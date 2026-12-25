# Docs por rama

> **Estado actual:** las tres ramas están integradas en `main` y los módulos Catalog, Identity, Transaction y Review son reales en el backend. El modelo `feat/foundation` ([ADR-012](../superpowers/specs/2026-05-09-frontend-architecture-design.md#adr-012--modelo-de-ramas-paralelas-partiendo-de-featfoundation)) ya no se usa: las ramas nuevas salen de `main` y abren PR contra `main`.

Cada doc queda como mapa de su área: UCs, archivos y zonas compartidas. Las tareas y tablas de status son el registro de cómo se planificó.

| Área | UCs | Backend | Doc |
|---|---|---|---|
| Dorsales | UC-02, UC-04, UC-05 | ✅ Catalog | [`feat-dorsales.md`](feat-dorsales.md) |
| Usuarios | UC-01, UC-09, UC-10, UC-11 | ✅ Identity y Review | [`feat-usuarios.md`](feat-usuarios.md) |
| Transacciones | UC-03, UC-06, UC-07, UC-08 | ✅ Transaction | [`feat-transacciones.md`](feat-transacciones.md) |

## Antes de tocar un área

1. Parte de la última versión de `main` (`git switch main && git pull`).
2. Lee el [README del proyecto](../../README.md) y el doc del área.

## Regla de oro para evitar conflictos

> Solo tocas archivos dentro de tu **slice**. Si necesitas tocar una **zona compartida**, abres un PR aparte (rama `chore/<motivo>` o `docs/<motivo>`) o avisas en el canal antes de tocarlo.
