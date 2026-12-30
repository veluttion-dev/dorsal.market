# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

`dorsal.market` — marketplace de dorsales de carrera con escrow. Monorepo pnpm + Turborepo. Web prioritario (Next.js 16); móvil (Expo) es una fase futura no implementada. Backend FastAPI hexagonal en **repo separado**.

Lee `README.md` para el panorama completo, `DESIGN.md` para el diseño y `docs/superpowers/specs/2026-05-09-frontend-architecture-design.md` para las 16 ADRs con el porqué de cada decisión.

## Commands

```bash
pnpm install                                  # instala todo el workspace
pnpm dev                                       # arranca apps/web en :3000
pnpm mock:catalog                              # Catalog falso en :8000 (scripts/mock-catalog) para trabajar sin backend

pnpm turbo run lint typecheck test build        # pipeline completo (lo que corre CI)
pnpm turbo run typecheck                        # solo tsc --noEmit en todo el monorepo
pnpm turbo run test                             # vitest run en todos los paquetes
pnpm --filter @dorsal/schemas test              # tests de un solo paquete
pnpm --filter @dorsal/web test:e2e              # Playwright (requiere navegadores instalados)
# E2E contra el back real: proyecto Playwright `real-backend` (`apps/web/e2e/real-backend/`): `NEXT_PUBLIC_REAL_API_MODULES=dorsals,users,transactions,reviews E2E_SELLER_TOKEN=… E2E_BUYER_TOKEN=… pnpm --filter @dorsal/web exec playwright test --project real-backend`, con el back en `:8000` (`ENVIRONMENT=local`), `stripe listen` y `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_…` en `apps/web/.env.local`. Tokens con `scripts/issue_local_token.py` del back; `E2E_RELEASE=1` libera el pago y exige un vendedor con Connect de test real. Sin tokens, la spec se salta.
pnpm format                                     # auto-formatea con Biome
```

Un solo test: `pnpm --filter @dorsal/<pkg> exec vitest run -t "nombre del test"` o `... <ruta/al/archivo.test.ts>`.

## Entorno (importante)

- **Node ≥20** (`engines.node: ">=20.0.0"`). El CI pina **Node 20** vía `.nvmrc` para reproducibilidad, pero **Node 22 LTS también funciona** (typecheck/lint/test/build verifican verde en ambas). Lo que importa es no usar <20. Si tu shell trae una versión incompatible, activa con `nvm use` o prefija `export PATH="$HOME/.nvm/versions/node/v20.*/bin:$PATH"`. Mantén `.nvmrc` y el CI sincronizados si decides subir el pin.
- **pnpm 9.12.0** vía corepack.
- **Corre `pnpm install` tras cada pull/checkout antes de typecheck/build.** Hay deps externas (`@stripe/*`, `@sentry/nextjs`) declaradas en `apps/web/package.json` que, si no están en `node_modules`, hacen fallar `tsc` con `TS2307: Cannot find module`. Cuidado: **Turbo cachea typecheck/test**, así que un `turbo run typecheck` puede dar verde por caché aunque falte instalar; usa `--force` para verificación real.
- Artefactos de Playwright (`test-results/`, `playwright-report/`) están en `.gitignore`. Biome respeta el ignore file (`useIgnoreFile`), así que no se lintean; no los versiones.
- `apps/web` necesita `apps/web/.env.local` — cópialo de `.env.example` y pon un `NEXTAUTH_SECRET` real.
- Next.js 16 usa **Turbopack por defecto** en dev y build. `next.config.ts` es Turbopack-compatible (sin hooks `webpack`; `typedRoutes` es opción de nivel superior). No hace falta ningún flag en el script `dev`.
- **`msw/browser` nunca debe entrar al bundle servidor** (su exports map tiene `"node": null`). Por eso el arranque del worker MSW vive en `components/msw-bootstrap.tsx` y se carga con `next/dynamic({ ssr: false })` desde `providers.tsx`. Si tocas esa zona, mantén ese aislamiento.

## Arquitectura — big picture

### Monorepo
- `apps/web` — Next.js 16 App Router. Única app activa.
- `packages/schemas` — Zod schemas, **única fuente de verdad** de tipos + validación. Todo lo demás deriva de aquí (`z.infer`).
- `packages/api-client` — cliente HTTP, puertos, adapters, MSW, TanStack Query provider. Ver "Mock layer".
- `packages/domain` — lógica pura sin I/O (canBuyDorsal, formatPrice, computeTimelineProgress).
- `packages/ui-tokens` — design tokens consumidos por `tailwind.config.ts`.
- `packages/tsconfig` — configs TS base compartidas.

### Mock layer intercambiable (ADR-004 — clave del proyecto)
`packages/api-client` define un **puerto** (interfaz TS) por bounded context del backend: `DorsalsPort`, `UsersPort`, `TransactionsPort`, `ReviewsPort`, `AlertsPort`, `NotificationsPort`, `WalletPort`, `UploadsPort` y `UsagePort` (contadores anónimos de los pasos de compra y publicación: `lib/track.ts` envía `POST /api/v1/events` y el administrador los ve en `/admin/uso`; no tiene mock MSW). Cada puerto tiene un **HTTP adapter** real (`UploadsPort` tiene además `UploadsMockAdapter`, que se usa solo fuera de producción y si `dorsals` no está en la lista de módulos reales). En desarrollo, los módulos que no estén en esa lista se interceptan con **MSW** (`src/msw/`); en producción MSW no arranca.

La env var `NEXT_PUBLIC_REAL_API_MODULES` (CSV) decide qué módulos van contra el backend real; el resto los mockea MSW en dev. Estado backend: Catalog, Transaction, Identity, Review, Alert, Notification y Wallet están implementados (`wallet`, ADR-048 del back, aún sin desplegar). Review devuelve una página (`{items,total,page,page_size,total_pages}` desenvuelta en `ReviewsHttpAdapter`, ADR-041 del back). El front se adapta al contrato del back (ADR-040): los esquemas zod reflejan sus respuestas. `.env.example` trae `NEXT_PUBLIC_REAL_API_MODULES=dorsals` como default de dev. Las notificaciones no tienen mock: van siempre al backend.

**Catalog (`dorsals`) no tiene handler MSW** y nunca se mockea: el tipo `ApiModule` de `src/msw/index.ts` lo excluye y `msw-bootstrap.tsx` lo filtra antes de `buildHandlers`. Si trabajas el front sin backend, arranca `pnpm mock:catalog` en `:8000` (con `dorsals` en la lista, para que las fotos se suban al mock). Solo hay handlers MSW para `users`, `transactions`, `reviews`, `wallet` y `alerts`. **`wallet`** tiene contrato real en el back (`GET /api/v1/wallet`, `GET .../movements`, `POST .../withdrawals` con `Idempotency-Key`): es el saldo de la cuenta Stripe Connect del vendedor, con retirada al banco registrado en Stripe (mínimo 5 €) y pago automático a los 60 días; no hay recargas, PayPal ni IBAN. Va con MSW hasta que se añada `wallet` a `NEXT_PUBLIC_REAL_API_MODULES`. **`alerts`** (alertas de carrera, `features/alerts`, pestaña `/perfil/alertas`, botón «Avisarme» en el calendario y oferta en `/dorsales` sin resultados) sí tiene contrato real en el back (ADR-046, `api/v1/alerts*`, aviso en la campanita al publicar un dorsal; el correo solo se registra en el log): va con MSW hasta que se añada `alerts` a `NEXT_PUBLIC_REAL_API_MODULES`. MSW no puede disparar avisos al publicar (el Catalog no tiene mock), así que eso solo se ve contra el back real. La API mock vive en la memoria de la página: en los e2e, navega dentro de la app en vez de `page.goto` o perderás el estado.

Los componentes **nunca llaman `fetch`** — solo usan hooks de TanStack Query que envuelven los puertos. Migrar de mock a real es cambiar la env var, sin tocar UI.

### Auth
Auth.js v5 (`apps/web/lib/auth.ts`, `auth.config.ts`; `proxy.ts` protege `/vender`, `/perfil`, `/compra` y `/admin`, este último solo para el grupo `admin` de Cognito). Una cuenta `admin` solo usa su panel (`app/(admin)`, sin la navegación de la web): cualquier otra página le redirige a `/admin`. Las disputas no se reparten solas: un administrador se la asigna y solo quien la lleva escribe y resuelve. El HTTP client (`packages/api-client/src/http.ts`) envía `Authorization: Bearer <JWT>` cuando hay sesión. También envía `X-User-Id`, herencia del primer Catalog: el backend actual no la lee.

**Cognito es el dueño del auth real.** El backend no expone rutas de registro/login; solo la recuperación de contraseña (`/api/v1/auth/password-reset`, enlace propio de 15 min a `/recuperar/{token}`). El front tiene tres vías:

- **Login propio** (Cognito configurado y `users` real, o producción): el provider Credentials autentica contra Cognito con `USER_PASSWORD_AUTH` (`lib/cognito/api.ts`); registro, confirmación y recuperación van por `app/api/account/[action]` (la recuperación llama al back).
- **Hosted UI/OIDC** (provider Cognito): botón de Google (`identity_provider=Google`, requiere el IdP de Google activado en el pool; solo se muestra con `NEXT_PUBLIC_COGNITO_GOOGLE_ENABLED=true`) y, en dev con `users` mockeado, botón de Cognito.
- **Usuario demo / MSW** (solo `NODE_ENV=development` con `users` mockeado): `demo@dorsal.market` / `demo1234` y token `mock:`. Nunca contra el backend real.

PRE está en AWS `eu-north-1`: pool `eu-north-1_jOMl3gQ2e`, dominio `dorsales-pre`; el client id (sin secreto) sale de `terraform output cognito_client_id` en `infra/` del backend.

### Identity (bounded context de usuarios)
Contrato real (ver `postman/identity_bounded_context.postman_collection.json`):

```text
GET   /api/v1/me                       # perfil privado, Bearer requerido (provisiona el user local)
PATCH /api/v1/me                       # update parcial; solo campos presentes; age 14-120; estimated_time HH:MM:SS
GET   /api/v1/users/{user_id}/public   # perfil público + reputación, sin auth
```

Perfil **plano** (sin objetos anidados) en `packages/schemas/src/user.ts` (`UserProfile`, `PatchUserProfileInput`, `PublicUserProfile`). El backend devuelve los flags `profile_complete` y `runner_data_complete`; **`profile_complete` es el gate de compra** (checkout, `canBuyWithProfile`). El front vive en `features/users` (UC-01/09/10/11). Reviews (UC-11) tienen contrato real.

### Transaction (estados de la operación)
Contrato real (ver `postman/transaction_bounded_context.postman_collection.json`). El detalle expone `status` (técnico) y `lifecycle_state`; el listado de historial expone `technical_status`, `ui_status` y `ui_status_label`.

**`TransactionStatus` tiene un único juego canónico en MAYÚSCULAS** (`packages/schemas/src/transaction.ts`): `PENDING_PAYMENT`, `PAYMENT_RECEIVED`, `TRANSFER_IN_PROGRESS`, `TRANSFER_SUBMITTED`, `IN_DISPUTE`, `RELEASED_TO_SELLER`, `REFUNDED_TO_BUYER`, `CANCELLED`. Es lo que devuelven backend y MSW. Los alias legacy en minúsculas (`paid`, `transfer_in_progress`, `released_to_seller`…) **se eliminaron** (issue #7): no vuelvas a añadirlos ni a duplicar guards may/min en los componentes (`confirm-action`, `transfer-actions`, `compra/[transactionId]`, `review-form`). `TimelineEventType` y `DorsalStatus` sí usan minúsculas legítimamente — no los confundas con `TransactionStatus`.

### Web app
- Server Components por defecto; `'use client'` solo para interactividad. SSR/SSG es crítico (SEO de marketplace).
- Route groups: `(marketing)` público SEO, `(app)` navegable/protegido, `(auth)` login/registro.
- Estilos: Tailwind + shadcn/ui (`components/ui/`), tokens vía CSS vars. Marca Kmbio (guía en `kmbio-brand/`): rojo `#E63B2E`, negro `#111111`, Anybody al 75 % de ancho en titulares y Onest en texto; logos, iconos y el logo de los correos (`logo-email.png`) en `apps/web/public/brand/`. Modo claro por defecto; el oscuro solo entra si el navegador lo pide (`prefers-color-scheme: dark`), sin interruptor: los tokens oscuros viven en `app/globals.css` (neutros de `kmbio-brand/tokens`) y Tailwind va con `darkMode: 'media'`. Para superficies de la app usa los tokens (`bg-bg-*`, `text-text-*`, `border-text-primary` para el borde fuerte); `ink` y `paper` son materiales fijos (dorsal de papel, marcador) y no cambian con el tema. Los textos de error llevan `dark:text-red-400`. Los colores por distancia salen de la paleta de marca (`features/dorsals/lib/distance-colors.ts`).
- Nav responsive: el cluster de enlaces vive en `components/layout/nav.tsx` (`hidden md:flex`); en móvil (`md:hidden`) hay un menú hamburguesa en `nav-mobile.client.tsx` que abre el `Sheet` (`components/ui/sheet.tsx`, ahora con `SheetTitle`/`SheetDescription` para a11y).
- Forms: react-hook-form + zodResolver con los schemas de `packages/schemas`.
- `features/<dominio>/` agrupa hooks/componentes/server-fetchers por slice funcional.

## Modelo de ramas

`main` es la rama de integración: las ramas de trabajo salen de `main` y abren PR contra `main`. Vercel solo construye `main`.

El modelo inicial (ADR-012: `feat/foundation` y tres ramas de features en paralelo) ya no se usa: esas ramas están integradas. `docs/branches/feat-*.md` sigue sirviendo como mapa de qué archivos pertenecen a cada área. Antes de tocar una zona compartida (`components/layout/nav.tsx`, `providers.tsx`, `api-client/src/http.ts`, `factory.ts`, `packages/domain/**`), coordina o hazlo en un PR aparte.

## Convenciones

- Conventional Commits con scope = paquete/área: `feat(dorsals):`, `fix(api-client):`, `chore(web):`.
- TypeScript estricto con `exactOptionalPropertyTypes` y `noUncheckedIndexedAccess` — cuidado con `undefined` en props opcionales y con accesos a índices de arrays.
- Tests: pirámide pragmática. Siempre dominio puro, schemas (casos válidos+inválidos), adapters HTTP. No se persigue cobertura alta porque sí.
- Para features no triviales: usar las skills de superpowers (`brainstorming` → `writing-plans` → `executing-plans`).

## Backend (repo paralelo)

FastAPI + SQLAlchemy 2 (Alembic) + PostgreSQL + Stripe Connect + S3 + Cognito, hexagonal (repo `MVP-Dorsales`). Desplegado en AWS `eu-north-1` (PRE); la web, en Vercel (<https://dorsal-market.vercel.app>). Contratos en `postman/dorsales-api.postman_collection.json` (Catalog), `postman/transaction_bounded_context.postman_collection.json` (Transaction) y `postman/identity_bounded_context.postman_collection.json` (Identity); Review, Alert y Notification no tienen colección aquí. Levantar en `http://localhost:8000` para trabajar contra módulos reales.
