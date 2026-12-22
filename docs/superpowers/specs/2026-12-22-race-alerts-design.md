# Alertas de carrera: aviso cuando se publica un dorsal

Fecha: 2026-12-22 · Estado: **pendiente de aprobación**

## Objetivo

Un usuario con sesión pide «avísame» para una carrera. Cuando alguien publica un dorsal de esa carrera, recibe una notificación en la campanita y, cuando el back tenga correo, un email.

## Decisiones ya tomadas

- Alcance: front + back, **sin correo real**. El envío queda tras un puerto con un adaptador que solo registra en el log. El consumidor SQS de correo sigue siendo el stub de la «Fase C».
- La carrera se identifica por **nombre normalizado**: sin tildes, en minúsculas y sin signos. El dorsal solo guarda `race_name` en texto libre.
- Entradas en el front: botón en cada carrera del calendario, aviso en `/dorsales` sin resultados y pestaña «Alertas» en el perfil.

## Contrato (nuevo, bajo `api/v1/alerts`, con Bearer)

| Método | Ruta | Cuerpo | Respuesta |
|---|---|---|---|
| POST | `/api/v1/alerts` | `{ race_name }` (3–120 caracteres) | 201 `RaceAlert`. Si ya existe la misma carrera normalizada, 200 con la existente y reactivada |
| GET | `/api/v1/alerts` | — | `{ items: RaceAlert[], total }` |
| PATCH | `/api/v1/alerts/{id}` | `{ active }` | `RaceAlert` |
| DELETE | `/api/v1/alerts/{id}` | — | 204 |

`RaceAlert = { id, race_name, active, created_at, last_notified_at | null }`.
Máximo 20 alertas por usuario (422 al pasarse). Solo el dueño las ve y toca; las ajenas dan 404.

## Back (MVP-Dorsales, hexagonal)

- **Modelo**: entidad `RaceAlert` (`user_id`, `race_name`, `race_key`, `active`, `last_notified_at`). Tabla `race_alerts`, única por `(user_id, race_key)`, migración Alembic nueva.
- **`race_key`**: NFKD sin marcas, minúsculas, todo lo que no sea letra o dígito pasa a un espacio, espacios colapsados.
- **Casado**: la alerta casa con un dorsal si su `race_key` aparece en el del dorsal **como palabras completas**. «valencia» casa con «Maratón Valencia 2027», pero «10k valencia» no casa con «Maratón Valencia». Se resuelve en una consulta SQL.
- **Casos de uso**: crear, listar, activar/pausar y borrar.
- **Disparo**: `PublishDorsalUseCaseImpl`, solo cuando `publish=True`, llama a un puerto nuevo `DorsalPublishedAlertPort` dentro de la unidad de trabajo, igual que ADR-029. Para cada usuario con alerta activa que case:
  - se crea una `Notification` (`type=race_alert`, enlace a `/dorsales/{id}`) y se actualiza `last_notified_at`;
  - un usuario con dos alertas solapadas recibe **un solo aviso** por dorsal;
  - **el vendedor no se avisa a sí mismo**.
- **Correo**: `RaceAlertEmailPort` con adaptador de log. Se invoca **después del commit** y un fallo se captura y se registra, de modo que nunca rompe la publicación. El pie del correo enlazará a `/perfil/alertas`.
- **Docs**: ADR-046 en `DECISIONS.md`, spec en `openspec/specs/notifications`, nota en `docs/planning`, colección Postman.
- **Tests**: normalización, casado (palabras completas), límite y unicidad, privacidad entre usuarios, no avisar al vendedor, un solo aviso por usuario, que un fallo del correo no rompa la publicación y que publicar un borrador no avise.

## Front (dorsal.market)

- **Schemas**: `packages/schemas/src/alert.ts` con tests.
- **Cliente**: `AlertsPort`, `AlertsHttpAdapter` y handler MSW con el mismo contrato. `alerts` se añade a `ApiModule`: va con MSW hasta ponerlo en `NEXT_PUBLIC_REAL_API_MODULES`.
- **MSW no dispara avisos**: el Catalog no tiene mock, así que el aviso al publicar solo se ve contra el back real.
- **Hooks**: `features/alerts` con `useMyAlerts`, `useCreateAlert`, `useToggleAlert` y `useDeleteAlert`.
- **Calendario**: botón campana «Avisarme» en `RaceCard`, con estado «Con aviso». Sin sesión lleva a `/login?callbackUrl=…`.
- **`/dorsales` sin resultados**: si hay un nombre de carrera buscado, ofrece «Avísame cuando haya uno» para ese nombre.
- **Perfil**: pestaña **Alertas** (`/perfil/alertas`) con la lista, pausar/reanudar y borrar. Añadida a `ProfileShell` y protegida por `isProtectedPath`, que ya cubre `/perfil`.
- **Textos**: 5 idiomas. Tests de componentes y e2e del flujo con MSW. Actualizar CLAUDE.md (módulo `alerts` mockeado).

## Fuera de esta entrega

- **Correo real (SES)**. Tiene dos requisitos previos que ya figuran en `pendientes-ses-stripe.md`: salir del sandbox de SES y añadir un **enlace de baja de un clic firmado** en cada correo (obligación legal). Hasta entonces se gestiona desde el perfil.
- Alertas por distancia, precio o ciudad.
- Avisar de dorsales ya publicados al crear la alerta.

## Orden de trabajo

1. Back: dominio → persistencia + migración → casos de uso → controlador → disparo al publicar → docs. `ruff` y `pytest` en verde. Rama `feat/race-alerts`, un commit.
2. Front: schemas → cliente + MSW → hooks → pestaña del perfil → calendario → `/dorsales` vacío → textos → tests. Pipeline completo y Playwright.
3. Verificación en vivo con el back local y capturas.
