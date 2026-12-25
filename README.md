# dorsal.market

Marketplace de **dorsales de carreras populares** con pago en custodia (escrow). Vendedores publican dorsales que no pueden usar; compradores pagan vía Stripe; el dinero se libera cuando ambos confirman el cambio de titularidad. Modelo BlaBlaCar, dominio "running".

> Estado: en desarrollo activo. Web prioritario (Next.js); móvil llegará después con Expo (no hay nada implementado). Backend FastAPI hexagonal en repositorio paralelo (`MVP-Dorsales`). La marca visible en la web es **KMBIO**.

---

## Tabla de contenidos

- [Tech stack](#tech-stack)
- [Estructura del repo](#estructura-del-repo)
- [Quickstart](#quickstart)
- [Modelo de trabajo (varios devs en paralelo)](#modelo-de-trabajo-varios-devs-en-paralelo)
- [Documentación](#documentación)
- [Comandos útiles](#comandos-útiles)
- [Backend en repo paralelo](#backend-en-repo-paralelo)
- [Despliegue](#despliegue)
- [Convenciones](#convenciones)

---

## Tech stack

| Capa | Tecnología | Por qué |
|---|---|---|
| **Monorepo** | pnpm workspaces + Turborepo | `node_modules` minimalista, cache de build/test por paquete |
| **Lenguaje** | TypeScript 5.6 estricto (`exactOptionalPropertyTypes`, `noUncheckedIndexedAccess`) | Tipado serio en límites entre módulos |
| **Runtime** | Node ≥20 (`engines: ">=20.0.0"`) | CI pina Node 20 vía `.nvmrc`; Node 22 LTS también funciona (verificado) |
| **Web framework** | Next.js 16 (App Router, Server Components) | SSR/SSG real → SEO crítico para un marketplace |
| **Estilos** | Tailwind CSS + shadcn/ui + CSS vars | Tokens del mockup mapeados a Tailwind theme; primitivos accesibles (Radix) |
| **Theming** | CSS vars + `prefers-color-scheme` (Tailwind `darkMode: 'media'`) | Claro por defecto; oscuro solo si el navegador lo pide, sin interruptor |
| **Auth** | Auth.js v5 + Cognito (formulario propio y Hosted UI; usuario demo solo en dev) | Sesión por cookie HTTP-only firmada; Cognito es el dueño del login/registro real |
| **Estado servidor** | TanStack Query v5 | Caché, dedup, optimistic updates, paginación |
| **Filtros en URL** | nuqs | Filtros compartibles sin store de estado cliente |
| **Forms** | react-hook-form + Zod | Validación cliente/servidor compartida desde el mismo schema |
| **Mocks API** | MSW v2 (Mock Service Worker) | Solo en desarrollo: intercepta `fetch` de los módulos que no estén en `NEXT_PUBLIC_REAL_API_MODULES` |
| **Idiomas** | next-intl | es (por defecto), en, ca, eu, gl |
| **Pagos** | Stripe Connect + Stripe Elements | Escrow real, test mode en dev |
| **Tests unit/integration** | Vitest + Testing Library + happy-dom | Rápido, ES modules nativo |
| **Tests E2E** | Playwright | Chrome en CI, headed local |
| **Lint/format** | Biome 1.9 | Un solo binario, ~10× más rápido que ESLint+Prettier |
| **Iconos** | lucide-react | Tree-shakeable, los que shadcn adopta |
| **CI** | GitHub Actions + Turborepo cache | Tareas afectadas por cada cambio se ejecutan solas |
| **Deploy web** | Vercel | Solo construye `main`; las demás ramas saltan vía *Ignored Build Step* — ver [Despliegue](#despliegue) |
| **Observabilidad** | Sentry (`@sentry/nextjs` 10) | Enganchado con `instrumentation.ts`, `instrumentation-client.ts` y `withSentryConfig`; solo envía si hay DSN, y los source maps se suben solo con `SENTRY_AUTH_TOKEN` |
| **Móvil (futuro)** | Expo + React Native, FlashList, MMKV, Reanimated, expo-sqlite | Plan, no implementado todavía |

Cualquier decisión arquitectónica está documentada como ADR en [`docs/superpowers/specs/2026-05-09-frontend-architecture-design.md`](docs/superpowers/specs/2026-05-09-frontend-architecture-design.md).

---

## Estructura del repo

```
dorsal.market/
├── apps/
│   └── web/                          # Next.js 16 — la app web (única app por ahora)
├── packages/
│   ├── api-client/                   # Cliente HTTP + puertos + adapters HTTP + MSW + TanStack Query provider
│   ├── domain/                       # Lógica pura sin I/O (canBuyDorsal, formatPrice, timeline)
│   ├── schemas/                      # Zod schemas: dorsal, user, transaction, review, notification, alert, wallet, race, common
│   ├── ui-tokens/                    # Design tokens (colores, radii, fuentes) consumidos por Tailwind
│   └── tsconfig/                     # Configs TS base (base.json, nextjs.json, react-native.json, library.json)
├── docs/
│   ├── superpowers/
│   │   ├── specs/                    # Specs de arquitectura y features
│   │   └── plans/                    # Planes de implementación por rama
│   ├── branches/                     # Onboarding por rama (ramas ya integradas)
│   └── reviews/                      # Notas de revisión y QA (históricas)
├── mockups/                          # 6 HTML del diseño inicial (histórico)
├── postman/                          # Contratos de Catalog, Transaction e Identity
├── scripts/mock-catalog/             # Catalog falso en :8000 para trabajar sin backend
├── DESIGN.md                         # Guía de diseño actual
├── .github/workflows/ci.yml          # Pipeline CI
├── biome.json
├── turbo.json
├── pnpm-workspace.yaml
└── package.json
```

---

## Quickstart

**Prerrequisitos:** Node ≥20 (`nvm use` instala la versión de `.nvmrc`; Node 22 también vale), pnpm 9 (`corepack enable && corepack prepare pnpm@9.12.0 --activate`).

```bash
# 1. Instala dependencias
pnpm install

# 2. Configura variables de entorno de la web
cp .env.example apps/web/.env.local
# Edita NEXTAUTH_SECRET (genera uno con `openssl rand -base64 32`)

# 3. Sin backend: levanta un Catalog falso en :8000 (en otra terminal)
pnpm mock:catalog

# 4. Arranca la web (MSW activo para los módulos mockeados)
pnpm dev
```

Web app: <http://localhost:3000>.

Con `NEXT_PUBLIC_REAL_API_MODULES=dorsals` (el valor por defecto) puedes entrar con el usuario demo (`demo@dorsal.market` / `demo1234`, botón en `/login`), que solo existe en desarrollo y mientras `users` esté mockeado.

Para conectar **módulos reales** del backend, edita `NEXT_PUBLIC_REAL_API_MODULES` en `apps/web/.env.local`:

```env
# CSV de módulos contra backend real: dorsals, users, transactions, reviews, alerts, wallet.
# El resto se mockea con MSW (solo en desarrollo).
NEXT_PUBLIC_REAL_API_MODULES=dorsals,users,transactions,reviews,alerts
```

Y levanta el backend en `http://localhost:8000` en lugar del mock (ver [Backend en repo paralelo](#backend-en-repo-paralelo)).

Catalog (`dorsals`) no tiene mock MSW: necesita el backend o `pnpm mock:catalog`. Las notificaciones tampoco: siempre van al backend.

---

## Modelo de trabajo (varios devs en paralelo)

`main` es la rama de integración: las ramas de trabajo salen de `main` y abren PR contra `main`.

El arranque del proyecto usó otro modelo (una rama `feat/foundation` de la que salían `feat/dorsales`, `feat/usuarios` y `feat/transacciones` en paralelo, [ADR-012](docs/superpowers/specs/2026-05-09-frontend-architecture-design.md#adr-012--modelo-de-ramas-paralelas-partiendo-de-featfoundation)). Esas tres ramas ya están integradas y `feat/foundation` se ha quedado atrás respecto a `main`.

El reparto por slices sigue siendo útil para no pisarse:

| Área | UCs | Slice |
|---|---|---|
| [Dorsales](docs/branches/feat-dorsales.md) | UC-02, UC-04, UC-05 | `apps/web/app/(app)/{dorsales,vender}/**`, `apps/web/features/dorsals/**`, `apps/web/components/dorsal/**` |
| [Usuarios](docs/branches/feat-usuarios.md) | UC-01, UC-09, UC-10, UC-11 | `apps/web/app/(auth)/**`, `apps/web/app/(app)/perfil/**`, `apps/web/features/users/**` |
| [Transacciones](docs/branches/feat-transacciones.md) | UC-03, UC-06, UC-07, UC-08 | `apps/web/app/(app)/compra/**`, `apps/web/features/transactions/**`, `apps/web/components/transaction/**` |

**Zonas compartidas que requieren coordinación** (toque con comunicación previa, idealmente en un PR aparte):
- `apps/web/components/layout/nav.tsx`
- `apps/web/components/providers.tsx`
- `packages/api-client/src/http.ts`, `factory.ts`
- `packages/domain/**`

---

## Documentación

| Documento | Para qué |
|---|---|
| [`docs/superpowers/specs/2026-05-09-frontend-architecture-design.md`](docs/superpowers/specs/2026-05-09-frontend-architecture-design.md) | **Arquitectura completa**: 16 ADRs con decisión + alternativas + por qué + cuándo reconsiderar |
| [`docs/superpowers/plans/2026-05-09-feat-foundation.md`](docs/superpowers/plans/2026-05-09-feat-foundation.md) | Plan de implementación de la rama foundation (ya ejecutado) |
| [`docs/superpowers/plans/2026-05-09-feat-dorsales.md`](docs/superpowers/plans/2026-05-09-feat-dorsales.md) | Plan de implementación de feat/dorsales (12 tasks) |
| [`docs/superpowers/plans/2026-05-09-feat-usuarios.md`](docs/superpowers/plans/2026-05-09-feat-usuarios.md) | Plan de implementación de feat/usuarios (10 tasks) |
| [`docs/superpowers/plans/2026-05-09-feat-transacciones.md`](docs/superpowers/plans/2026-05-09-feat-transacciones.md) | Plan de implementación de feat/transacciones (13 tasks, contra backend real) |
| [`docs/branches/feat-*.md`](docs/branches/) | Onboarding por área: UCs, archivos owned/shared (checklists históricas) |
| [`DESIGN.md`](DESIGN.md) | Guía de diseño: color, tipografía, movimiento, idiomas |
| [`mockups/*.html`](mockups/) | Diseño visual inicial (histórico; el actual está en `DESIGN.md`) |
| [`postman/dorsales-api.postman_collection.json`](postman/dorsales-api.postman_collection.json) | Contrato del backend Catalog |
| [`postman/transaction_bounded_context.postman_collection.json`](postman/transaction_bounded_context.postman_collection.json) | Contrato del backend Transaction |
| [`postman/identity_bounded_context.postman_collection.json`](postman/identity_bounded_context.postman_collection.json) | Contrato del backend Identity (perfil) |

---

## Comandos útiles

```bash
# Dev
pnpm dev                                          # arranca apps/web en :3000

# Lint + format
pnpm format                                       # auto-formatea con Biome
pnpm format:check                                 # CI: verifica formato
pnpm turbo run lint                               # lint en todos los paquetes

# Typecheck + tests
pnpm turbo run typecheck                          # tsc --noEmit en todo el monorepo
pnpm turbo run test                               # vitest run en todos los paquetes
pnpm --filter @dorsal/schemas test                # solo un paquete

# Build
pnpm turbo run build                              # next build + tsc emit donde aplique

# Catalog falso en :8000 para trabajar sin backend
pnpm mock:catalog

# E2E
pnpm --filter @dorsal/web test:e2e                # Playwright (requiere navegadores instalados)

# Todo a la vez (lo que corre el CI)
pnpm turbo run lint typecheck test build
```

---

## Backend en repo paralelo

El backend es **un repo separado** (`MVP-Dorsales`): FastAPI + SQLAlchemy 2 (Alembic) + opyoid (DI) + PostgreSQL + Stripe Connect + S3 + Cognito, con arquitectura hexagonal.

| Módulo | Endpoints (resumen) | Auth | En el front |
|---|---|---|---|
| **Catalog** (dorsales y fotos) | `/api/v1/dorsals*` | lecturas públicas; publicar y subir fotos con Bearer | `dorsals` |
| **Transaction** (compra, escrow, disputas, admin) | `/api/v1/transactions*`, `/me/{purchases,sales,disputes}`, `/sellers/onboard`, `/admin/*` | Bearer (admin: grupo `admin` de Cognito) | `transactions` |
| **Identity** (perfil) | `/api/v1/me`, `/users/{id}/public` | Bearer (el perfil público, sin auth) | `users` |
| **Review** (reseñas) | `/api/v1/reviews`, `/users/{id}/reviews` | según endpoint | `reviews` |
| **Alert** (alertas de carrera) | `/api/v1/alerts*` | Bearer | `alerts` |
| **Notification** (avisos) | `/api/v1/me/notifications*` | Bearer | siempre real, sin mock |
| **Wallet** (saldo de Stripe del vendedor y retiradas; sin desplegar) | `/api/v1/wallet*` | Bearer | `wallet` |

Los contratos en `postman/` cubren Catalog, Transaction e Identity; el resto, los schemas zod de `packages/schemas`.

El cliente HTTP del front envía `Authorization: Bearer <JWT>` cuando hay sesión. También sigue enviando la cabecera `X-User-Id`, herencia de la primera versión de Catalog: el backend actual no la lee.

Para sumar un módulo nuevo del backend: ajusta los schemas zod a su contrato, añádelo a `NEXT_PUBLIC_REAL_API_MODULES` y retira su handler MSW cuando ya no haga falta.

---

## Despliegue

La web se despliega en **Vercel** vía la integración de Git, **solo desde `main`**. El entorno actual es de preproducción (PRE): web en <https://dorsal-market.vercel.app> y API en AWS `eu-north-1` (API Gateway + Lambda, definida en `infra/` del backend). No hay dominio propio configurado.

Variables a definir en Vercel (ver `.env.example`):

- `BACKEND_API_URL` y `NEXT_PUBLIC_BACKEND_API_URL`: la URL de la API (`terraform output api_gateway_url`).
- `NEXTAUTH_SECRET`, `NEXTAUTH_URL` y `NEXT_PUBLIC_SITE_URL` (sitemap, robots y metadatos).
- `AUTH_COGNITO_ID`, `AUTH_COGNITO_ISSUER`, `AUTH_COGNITO_DOMAIN`: pool `eu-north-1_jOMl3gQ2e`; el client id sale de `terraform output cognito_client_id`.
- `NEXT_PUBLIC_REAL_API_MODULES`: MSW no arranca en producción, así que todo va al backend (las fotos incluidas). Conviene listar igualmente los módulos, con `dorsals` y `wallet`.
- `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` y, para el feedback por correo, `RESEND_API_KEY`, `FEEDBACK_TO_EMAIL`, `FEEDBACK_FROM_EMAIL`.
- `SENTRY_DSN` y `NEXT_PUBLIC_SENTRY_DSN`; para subir source maps, `SENTRY_AUTH_TOKEN`, `SENTRY_ORG` y `SENTRY_PROJECT`.
- `NEXT_PUBLIC_COGNITO_GOOGLE_ENABLED=true` solo cuando Google esté activado en el pool de Cognito (hoy no lo está).

Para evitar que cada PR o rama de trabajo dispare un Preview Deployment que falla, el proyecto usa el **Ignored Build Step** de Vercel (Settings → Git): Vercel solo construye cuando la rama es `main` y salta el resto.

```bash
# Ignored Build Step (Behavior: "Run my Bash script")
if [ "$VERCEL_GIT_COMMIT_REF" = "main" ]; then exit 1; else exit 0; fi
```

`exit 1` = construir (rama `main`); `exit 0` = saltar (cualquier otra rama → el check sale como *skipped*, no *failed*). Vercel solo conoce la rama **origen** (`VERCEL_GIT_COMMIT_REF`), no el destino de la PR, así que "solo en main" equivale a desplegar únicamente la rama de producción. El CI de GitHub Actions (`ci.yml`) corre en las PRs y es el que valida lint/typecheck/test/build/e2e.

---

## Convenciones

- **Branches**: `feat/<nombre>` para features, `fix/<nombre>` para bugs, `chore/<nombre>` para tooling, `docs/<nombre>` para docs sueltas. Salen de `main`.
- **Commits**: [Conventional Commits](https://www.conventionalcommits.org/) — `feat(scope): mensaje`, `fix(scope): mensaje`. Scope = paquete o área (`web`, `api-client`, `schemas`, `dorsals`, `users`, `transactions`, ...).
- **PRs**: contra `main`. Squash merge. Descripción incluye: UCs cubiertos, screenshots (si es UI), checklist de test.
- **Tests**: pirámide pragmática. Siempre: dominio puro, schemas (válidos+inválidos), adapters HTTP. Casi siempre: hooks de mutación con invalidación. E2E: 4-6 happy paths.
- **Skills de superpowers**: para features no triviales, invocar `superpowers:brainstorming` antes de codear, luego `superpowers:writing-plans` para el plan, y `superpowers:executing-plans` (o subagent-driven) para ejecutar.

---

## Licencia

Privado, sin licencia pública. Confidencial.
