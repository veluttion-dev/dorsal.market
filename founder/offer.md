# Oferta de KMBIO

**Nombre de la oferta: «Dorsal a tu nombre o te devolvemos todo»** (protección de KMBIO). El producto es el mismo; lo que cambia es lo que se promete y se enseña antes de pagar. Todas las cifras en euros.

## 1. Lista de problemas (en palabras del comprador y del vendedor)

Sacados del panel de compradores (100), del de vendedores (40), de las 8 disputas y de `competitors.md`.

**Antes de comprar**
1. «No conozco KMBIO y no meto la tarjeta en una web nueva sin opiniones.» (confianza, 32 de 66 noes)
2. «¿Y si la carrera no permite el cambio de titular?»
3. «No sé hasta qué fecha se puede hacer el cambio ni cuánto cobra la organización.»
4. «El vendedor puede pedir más que el precio oficial.»
5. «Si ya lo consigo gratis en el club, el foro o Dorsal Pro, ¿para qué pago?» (hábito, 21)
6. «"Tu dinero está protegido" ya me lo dijeron la vez que me timaron.»
7. «No quiero que un desconocido vea mi DNI y mis datos.»
8. «Todavía no tengo ninguna carrera agotada que necesite» (necesidad, 8; no se arregla con oferta).

**Durante**
9. «7 días para el cambio son demasiados si la carrera está encima.» (plazo, 3 noes; compradores de última hora)
10. «El cambio de titular es un lío.»
11. «No sé en qué punto está mi dorsal.»
12. Vendedor: «Verificar identidad y IBAN en Stripe es mucho lío para recuperar 30–40 €.» (convivencia, 10 de 34 noes del panel de vendedores)
13. Vendedor: «Entrego mis datos bancarios a una web que no conozco.»
14. Vendedor: «Esperar hasta 12 días para cobrar.»

**Después / si falla**
15. «Si no llega a mi nombre, ¿me devuelven todo, o pierdo la gestión?»
16. «Reembolso íntegro o liberación íntegra: no hay punto medio» (4 de 8 disputas simuladas pedían un reparto).
17. «Corregir un nombre mal escrito cuesta 5 € y nadie lo cubre.» (D06)
18. «Se canceló la carrera y la organización solo ofrece traslado.» (D05)

## 2. Soluciones, valoradas y recortadas

Valor para el comprador (1–5) y coste de entregar (1–5, con las cifras del CFO). Se queda lo de valor alto y coste bajo.

| problema | solución | valor | coste | decisión | estado hoy |
| --- | --- | ---: | ---: | --- | --- |
| 2, 3 | Ficha por carrera, visible antes de pagar: si admite cesión, fecha límite, tasa de la organización | 5 | 3 | **entra** | por construir (hoy solo hay un aviso genérico) |
| 4 | Tope en el precio oficial de la inscripción, mostrado en el anuncio | 5 | 2 | **entra** | por construir |
| 15 | Garantía: «dorsal a tu nombre a tiempo o te devolvemos todo, tarifa incluida» | 5 | 2 | **entra** (ver coste abajo) | el reembolso existe; hay que devolver también la tarifa |
| 9 | Plazo del vendedor de 3 días si la carrera es en menos de 15 | 4 | 1 | **entra** | por construir (parámetro) |
| 7 | El vendedor solo ve los datos que la organización pide para el cambio | 4 | 3 | **entra** | por construir/revisar |
| 1, 6 | Primeras compras vigiladas a mano y transparencia sobre que KMBIO es nueva (sin inventar valoraciones) | 3 | 2 | **entra** | operativo, no es código |
| 12, 13 | Publicar antes de Stripe; configurar el cobro en la primera venta | 4 | 2 | **entra (lado vendedor)** | por construir (condición del consejo) |
| 16 | Tercera resolución: reembolso parcial | 4 | 2 | **entra tras el lanzamiento** | por construir |
| 1 | Valoraciones de compradores reales | 5 | 1 | **no se puede prometer aún**: no existen. Se activan tras las primeras compras | — |
| 5 | Competir con «gratis» bajando la tarifa a 0 | 1 | 5 | **se descarta**: pierde dinero | — |
| 11 | Estado del dorsal en tiempo real | 3 | 2 | ya existe en parte (seguimiento) | existe |
| 10 | Que KMBIO haga el cambio por el vendedor | 5 | 5 | **se descarta**: la organización lo exige al titular; no es entregable | — |
| 18 | Categoría de carrera cancelada | 3 | 3 | después | por construir |
| 17 | Cubrir correcciones de nombre | 2 | 4 | se descarta | — |

## 3. La pila

- **Núcleo (por el resultado):** corres la carrera agotada con el dorsal a tu nombre, o recuperas todo tu dinero.
- **Bonus 1 «Ficha de la carrera»:** antes de pagar ves si se puede ceder, hasta cuándo y cuánto cobra la organización. Mata el problema 2 y 3.
- **Bonus 2 «Precio justo»:** el vendedor no puede pasar del precio oficial; lo ves en el anuncio. Mata el problema 4 y la objeción de precio de los cazadores de gangas.
- **Bonus 3 «Plazo corto cuando hay prisa»:** 3 días en carreras a menos de 15 días. Mata el problema 9.
- **Garantía:** devolución total, tarifa incluida, si el dorsal no está a tu nombre en plazo. Coste modelado con la herramienta del CFO en el escenario B (procesamiento a cargo del vendedor): con la tarifa a 1,50 € y reembolsos del 15 % (estimación, 3 veces la base), cada compra deja **1,27 €** en lugar de 1,36 € y el equilibrio pasa de 6 a 7 compras al día (`cfo/B-garantia-15-1.50.md`). En el escenario A (KMBIO paga todo el procesamiento) **la garantía no es asumible**, porque ya pierde dinero con la tarifa de 1,50 €: no prometerla hasta confirmar con Stripe.
- **Urgencia y escasez:** no se inventa ninguna. La única real es que cada carrera tiene fecha límite de cambio, que ya está en la ficha.
- **Lado vendedor (no se ha vuelto a probar):** publicar gratis y sin Stripe, configurar el cobro cuando vende, cobrar dentro de pocos días de la confirmación. Es la condición del consejo de «menos fricción»; el panel de vendedores dice que solo 6 de 40 publicarían, así que es el cuello de botella.

## 4. Valoración con la ecuación de valor (1–10)

Estimación mía, no medida: se apoya en lo que dicen los paneles, pero son dos juicios y no un dato.

| elemento | antes | después | qué lo mueve |
| --- | ---: | ---: | --- |
| Resultado soñado (correr la carrera agotada) | 8 | 8 | no cambia: es el producto |
| Probabilidad percibida de conseguirlo | 4 | 6 | ficha de la carrera, tope de precio, garantía con devolución de tarifa. Sin opiniones reales no pasa de 6 |
| Tiempo hasta el resultado | 5 | 6 | plazo corto cuando hay prisa; sigue dependiendo de la organización |
| Esfuerzo y sacrificio | 5 | 6 | datos limitados al vendedor; sigue haciendo falta perfil completo y el cambio lo hace el vendedor |

## 5. Re-test con 20 compradores

Mismo guion de panel y misma semilla (718566), con el pitch nuevo (`pitch.md`; el anterior queda en `pitch-v1.md`): tarifa de protección 1,50 €, ficha de carrera, tope al precio oficial, garantía con devolución de tarifa, plazo de 3 días cerca de la carrera, datos limitados y aviso de que KMBIO es nueva.

| | compradores | compran | % |
| --- | ---: | ---: | ---: |
| Panel original, pitch con 0,50 € | 100 | 34 | 34 % |
| Re-test rápido, pitch nuevo con 1,50 € | 20 | 8 | 40 % |

**Cómo leerlo, con cuidado.** Aunque la semilla es la misma, el panel rápido no reparte las mismas 20 personas que las 20 primeras del panel de 100 (las tarjetas no coinciden), así que **no es una comparación de las mismas personas**. Con 20 compradores, 8 compras dan un 40 % con un margen amplio (aproximadamente entre el 22 % y el 61 %); la diferencia con el 34 % no es concluyente. Lo que sí se puede decir:

- **El precio no frena.** Con 1,50 € el panel compra igual o más que con 0,50 €; el peso del precio como motivo de rechazo es 1 de 12 noes (antes 2 de 66). La mediana de «una ganga» sube a 1,00 € (antes 0,50 €), lo que sugiere que con la garantía el comprador acepta pagar más, aunque con 20 respuestas es un indicio.
- **Lo que ha cambiado en las razones de compra.** Los compradores citan el tope de precio, que el pago quede retenido y la devolución total como motivos: «aquí el vendedor no puede pasar del precio oficial y no cobra hasta que el dorsal está a mi nombre. Por 1,50 € de más (...) me compensa probarlo una vez» (P001); «que te devuelvan todo si no llega me vale por 1,50 €» (P012).
- **Lo que no se movió.** La confianza sigue siendo el primer motivo de rechazo (6 de 12 noes) y el hábito el segundo (5): quienes compran por el grupo del club y quienes leen opiniones siguen en 0 % en el panel rápido. Las opiniones reales de otros corredores son lo que más piden para cambiar de idea, y no se pueden fabricar.
- **Un riesgo:** esto es simulación y mide cómo reaccionan unos modelos a un texto que describe cosas que aún no existen. El pitch solo es verdad cuando se construyan la ficha por carrera, el tope de precio, el plazo corto y la limitación de datos. Hasta entonces, no se debe publicar este texto.

## 6. Qué hacer con esto

1. Construir en este orden: ficha por carrera con plazo y tasa, tope en el precio oficial, devolución de la tarifa en los reembolsos, plazo corto cerca de la carrera, datos limitados al vendedor.
2. Confirmar con Stripe quién paga el procesamiento antes de prometer la garantía.
3. Conseguir las primeras 20–30 compras de verdad en un nicho y publicar valoraciones reales solo cuando existan.
4. Probar con personas reales el pitch de 1,50 € (ver `pricing.md`).

*Simulación. Las valoraciones de la ecuación son estimaciones. No es asesoramiento legal: una garantía de devolución y los textos de precio deben cumplir la normativa española de consumidores y comercio electrónico.*
