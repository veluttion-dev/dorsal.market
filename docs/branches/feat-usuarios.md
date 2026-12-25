# feat/usuarios

> **Estado actual:** esta área ya está implementada e integrada en `main`. Las tareas y el status de abajo son el registro histórico de la planificación; las ramas nuevas salen de `main`.

**Goal:** Implementar el modulo Identity: Cognito login/session, perfil privado, perfil publico, validacion de datos de corredor para compra, historial consumido desde `feat/transacciones` y resenas MVP.

**Backend status:** ✅ Identity y Review están en el backend (`GET/PATCH /api/v1/me`, `GET /api/v1/users/{user_id}/public`, `/api/v1/reviews`). Alertas (`/api/v1/alerts*`) y notificaciones también.

**AWS PRE:** región `eu-north-1`, Cognito pool `eu-north-1_jOMl3gQ2e`, Hosted UI domain `dorsales-pre`; client id y URL de la API con `terraform output` en `infra/` del backend.

**Plan actualizado:** [`docs/superpowers/plans/2026-05-30-feat-usuarios-backend-sync.md`](../superpowers/plans/2026-05-30-feat-usuarios-backend-sync.md).

**Plan anterior:** [`docs/superpowers/plans/2026-05-09-feat-usuarios.md`](../superpowers/plans/2026-05-09-feat-usuarios.md) queda como referencia historica; no ejecutar sin aplicar el sync del 2026-05-30.

---

## Casos De Uso Cubiertos

### UC-01 - Registro e inicio de sesion

- En entorno real, Cognito es la fuente de identidad. El front no debe llamar a `api/v1/auth/login` ni `api/v1/auth/register` porque el back no emite passwords/tokens propios.
- Auth.js usa login propio contra Cognito (`USER_PASSWORD_AUTH`) y el provider Cognito/OIDC (Google vía Hosted UI, solo con `NEXT_PUBLIC_COGNITO_GOOGLE_ENABLED=true`), y guarda en sesion el token para `Authorization: Bearer <JWT>`.
- En desarrollo, se puede conservar un bridge Credentials/MSW, pero solo si `users` no esta en `NEXT_PUBLIC_REAL_API_MODULES` y nunca en produccion.
- Tras primer login o perfil incompleto: redireccion a `/perfil/completar`.

### UC-09 - Perfil y datos de corredor

Pagina con tres secciones, alineadas con el contrato plano del back:

1. **Identidad**: `first_name`, `last_name`; `email` read-only desde Cognito; `dni`, `gender`, `age`.
2. **Contacto**: `phone_number`, `whatsapp_number`, `postal_code`, `address`.
3. **Datos de corredor para transferencia**: `estimated_time`, `t_shirt_size`, `club`, `federation_license`, `medical_info`, `emergency_contact`, `additional_info`.

El backend devuelve estos flags:

```text
profile_complete
runner_data_complete
```

`profile_complete` es el gate de compra (`canBuyWithProfile`). `runner_data_complete` se calcula en el back con `estimated_time`, `t_shirt_size` y `emergency_contact`.

### UC-10 - Historial

La pagina `/perfil/historial` ya fue creada en `feat/transacciones`.

Esta rama no debe crear `HistoryTabs` nuevo ni llamar a `api.transactions.listMine()`. Debe conservar el flujo actual:

```text
useMyPurchases()
useMySales()
```

### UC-11 - Resenas MVP

- Form rating 1-5 + comentario opcional.
- Visible en seguimiento de compra/venta cuando la transaccion lo permite.
- Backend Review ya existe; MSW solo si `reviews` no esta en `NEXT_PUBLIC_REAL_API_MODULES`.

---

## Archivos Owned

```text
apps/web/app/(auth)/login/page.tsx
apps/web/app/(auth)/registro/page.tsx
apps/web/app/(app)/perfil/page.tsx
apps/web/app/(app)/perfil/completar/page.tsx
apps/web/features/users/**
apps/web/e2e/auth.spec.ts
apps/web/e2e/profile.spec.ts
packages/schemas/src/user.ts
packages/schemas/src/review.ts
packages/api-client/src/{ports,adapters,msw}/users*.ts
packages/api-client/src/{ports,adapters,msw}/reviews*.ts
```

## Zonas Compartidas

- `apps/web/lib/auth.ts`: login con Cognito y fallback mock de desarrollo.
- `apps/web/auth.config.ts`: solo si cambian rutas protegidas.
- `apps/web/features/transactions/components/buyer-data-notice.client.tsx`: quitar copy temporal y mostrar estado real de perfil.
- `apps/web/features/transactions/components/checkout-form.client.tsx`: bloquear checkout si el perfil no tiene `runner_data_complete`.
- `apps/web/app/(app)/compra/[transactionId]/page.tsx`: insertar `ReviewForm`.
- `apps/web/app/(app)/perfil/historial/page.tsx`: solo verificar o enlazar, no reemplazar.

No meter un redirect global en `apps/web/app/(app)/layout.tsx` mientras `users` sea mockeado por navegador; ese layout corre server-side y no puede depender de MSW browser.

## Tareas Alto Nivel

- [ ] **Task 1** - Baseline contra `feat/foundation`, `origin/feature/UC-09-runner-profile` y AWS pre.
- [ ] **Task 2** - Rehacer schemas `users` al contrato plano `GET/PATCH /api/v1/me` + perfil publico.
- [ ] **Task 3** - Adaptar `UsersPort`/HTTP/MSW: `getMe`, `patchMe`, `getPublicProfile`; `login/register` solo mock/dev.
- [ ] **Task 4** - Configurar Auth.js Cognito/OIDC y conservar Credentials solo como fallback local.
- [ ] **Task 5** - Formularios `/perfil` y `/perfil/completar` con PATCH parcial.
- [ ] **Task 6** - Usar `profile_complete` y `runner_data_complete` en helpers/hooks.
- [ ] **Task 7** - Bloquear checkout cuando `runner_data_complete` sea false.
- [ ] **Task 8** - Preservar historial de `feat/transacciones` (`useMyPurchases`, `useMySales`).
- [ ] **Task 9** - Mantener Reviews en MSW hasta contrato back estable.
- [ ] **Task 10** - E2E auth/profile/checkout con modo Cognito pre y modo MSW local.
- [ ] **Task 11** - Pipeline verde + PR.

---

## Como Empezar

```bash
git switch main
git pull
git switch -c feat/<nombre>

# Con el backend (repo paralelo) en localhost:8000, en apps/web/.env.local:
#   BACKEND_API_URL y NEXT_PUBLIC_BACKEND_API_URL
#   NEXT_PUBLIC_REAL_API_MODULES=dorsals,users,transactions,reviews
#   AUTH_COGNITO_* (ver .env.example)
# Sin Identity real, NO anadas `users`: usuario demo demo@dorsal.market / demo1234

pnpm dev
# Visita http://localhost:3000/login
```

---

## Status

| Fecha | Estado |
|---|---|
| 2026-05-14 | Plan inicial listo, sin implementar. |
| 2026-05-24 | Plan actualizado tras `feat/transacciones` y revision de `MVP-Dorsales`; requiere mock server-side para Auth.js y reutiliza historial existente. |
| 2026-05-30 | Plan actualizado tras revisar ramas `MVP-Dorsales`: Identity/Cognito y UC-09 ya tienen contrato real en ramas remotas; `feat/usuarios` debe orientarse a `GET/PATCH /api/v1/me`, perfil publico y `runner_data_complete`. |
