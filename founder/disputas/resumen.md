# Simulación de disputas: 8 casos resueltos por 8 admins simulados

Cada caso (`casos/D01–D08.md`) lo resolvió un subagente distinto que solo conocía las reglas actuales de la app (`reglas.md`): reembolso íntegro al comprador o liberación íntegra al vendedor, irreversible, con notas obligatorias. Son casos inventados por nosotros, no incidencias reales; sirven para ver dónde falla el diseño, no para medir la tasa real de disputas.

## Resultado por caso

| caso | situación | decisión | min. admin | ¿bastaban 2 opciones? |
| --- | --- | --- | ---: | --- |
| D01 | prueba que no demuestra el cambio (captura de su propia inscripción) | reembolso | ~10 | sí, justas |
| D02 | la organización rechaza el cambio fuera de plazo | reembolso | 5–8 | sí |
| D03 | 10K Valencia: dorsal entregado tarde pero usado | liberar | 5–8 | sí |
| D04 | anuncio promete camiseta y bolsa que no llegan (perjuicio ≈ 15 € de 60 €) | liberar | ~12 | **no** |
| D05 | carrera cancelada; la organización solo ofrece trasladar | reembolso | ~10 | **no** |
| D06 | error de nombre del comprador (corregirlo cuesta 5 €) | liberar | 8–10 | **no** |
| D07 | sospecha de reventa doble (180 € vs 95 € oficial) | reembolso | ~12 | sí, con matices |
| D08 | queja del comprador después de la liberación automática | liberar | ~5 | **no** |

**Las dos opciones binarias bastaron en 4 de 8 casos y no en 4 de 8.** En los 4 casos donde no bastaron (D04, D05, D06, D08) el admin pidió lo mismo: un reparto (reembolso parcial o retención condicionada). Tiempo medio de admin ≈ 9 minutos por caso, sin contar las esperas de respuesta de las partes por el chat.

Coste orientativo: con 0,25 € de beneficio por operación, un solo caso de 9 minutos de admin consume el margen de decenas de operaciones (a 20 €/h son ~3 €, es decir, unas 12 operaciones sin incidencias). Cifra de ilustración, no dato; el CFO la usará como supuesto con rango.

## Huecos que se repiten en los 8 informes

1. **Sin criterios de resolución publicados.** Los términos legales tienen el marcador «[CRITERIOS DE RESOLUCIÓN]» vacío (8/8). Dos admins podrían decidir distinto el mismo caso.
2. **Sin reembolso parcial** (D04, D05, D06, D08; también citado en D01 y D03). Es el hueco que decide los casos de «culpa pequeña».
3. **Sin plazo máximo para que el admin resuelva** (D01, D03, D05, D06, D07): el dinero queda retenido y la carrera se acerca.
4. **La prueba es una imagen libre sin verificar** (D01, D02, D03, D07): nadie contrasta con la organización. En D02 el sistema aceptó como «prueba» un rechazo.
5. **Sin consecuencias para el vendedor ni marca de reincidencia** (D01, D02, D03, D04, D07): reembolsar no deja rastro en su cuenta.
6. **No se muestra el precio oficial** (D04, D07): el admin no puede comprobar sobreprecio ni el valor real de un extra. Coincide con lo que pidió el panel de compradores (tope en el precio oficial).
7. **Decisión irreversible y sin apelación** (D01, D06, D08).
8. **Sin categoría para fuerza mayor** (carrera cancelada o aplazada) ni aviso al comprador de qué pasa en ese caso antes de pagar (D05).
9. **Sin flujo previo para corregir datos** dentro del plazo (D06) ni regla sobre quejas tras la liberación automática (D08).
10. **Abuso posible por el comprador** (D03): abrir disputa después de haber corrido la carrera.

## Información que los admins habrían pedido (y la app no recoge)

- Justificante de la solicitud de cambio enviado a la organización, con fecha (D01, D02, D06).
- Confirmación escrita de la organización sobre estado del cambio, nombre del titular o condiciones del traslado (D01, D05, D06, D07).
- Precio oficial de la inscripción y fecha límite de cambios de titular de la carrera (D02, D04, D07).
- Captura del anuncio original y campo estructurado de «qué incluye» (D04).
- Registro de los avisos de plazo enviados al comprador (D08).

## Recomendaciones de producto que salen de aquí (para el plan)

1. Publicar criterios de resolución y plantillas de notas antes del lanzamiento (baja el tiempo de admin y hace las decisiones consistentes).
2. Añadir una tercera resolución: reparto o reembolso parcial (cubre 4 de 8 casos).
3. Guardar por carrera el precio oficial, el plazo de cambios y si admite cesión, y mostrarlo al comprador antes de pagar (resuelve D02, D04, D07 y pide el panel de compradores).
4. Pedir al vendedor un justificante estructurado (estado: aceptado / pendiente / rechazado) en vez de una imagen libre.
5. Plazo máximo de respuesta del admin, y marca de reincidencia o bloqueo de vendedores tras reembolsos por incumplimiento.
6. Corrección de datos del comprador dentro de los 5 días, antes de que exista disputa.

## Límites de esta simulación

Los 8 admins son modelos que leyeron las mismas reglas; no se ha puesto a prueba la reacción de compradores y vendedores reales ante cada decisión. Las decisiones son razonadas, no «correctas»: en D05 y D07 se pueden defender las dos salidas. Los tiempos de admin son estimaciones de los propios modelos.
