# Precio de KMBIO

Todas las cifras en euros (las herramientas imprimen «$» por defecto; léase €). Precio hoy: 0,50 € por compra, pagado por el comprador, encima del precio del dorsal.

## 1. El precio

**Recomendación: no lanzar con 0,50 € fijos. Probar una tarifa de protección de 1,50 € y otra de 2,00 € a cargo del comprador, con 0,50 € como control, y confirmar antes con Stripe quién paga el procesamiento.**

Por qué, con tres comprobaciones:

**Lo que dicen los compradores (panel de 100, simulado).** El rango aceptable va de 0,22 € a 2,99 €. El punto de mínima resistencia es 0,22 €; el punto de indiferencia, 0,52 €; por encima de 2,99 € demasiados dicen que no comprarían. Medianas: demasiado barato 0,10 €, una ganga 0,50 €, empieza a ser caro 2,00 €, demasiado caro 5,00 €. Los 0,50 € caen dentro del rango, pero en la zona que el comprador ve como «ganga»: no hay resistencia al precio actual y sí margen hasta cerca de 2 € antes de que empiece a parecer caro. El panel no rechaza la tarifa: en los motivos de rechazo, el precio pesa 2 de 66 (el peso está en confianza, 32, y hábito, 21). Es una simulación: sirve para decidir qué probar, no demuestra que se vaya a pagar.

**Lo que cobra la competencia** (de `competitors.md`, con enlaces allí): Dorsal Pro y los grupos de WhatsApp, foros y Telegram son gratis y sin custodia. El cambio de titular oficial cuesta 2–10 € a favor de la organización. Una tarifa de 1,50–2,00 € queda por debajo de lo que ya se paga al organizador por el cambio y es la única opción con el pago retenido; no hay que compararla con el 0 de los canales informales sino con lo que cuesta perder el dinero en un Bizum a ciegas.

**Lo que el negocio necesita** (de `numbers.json` y `cfo.md`; costes de Stripe de `cfo-sources.md`; el resto son estimaciones marcadas):

| escenario | tarifa | ganancia por compra | compras/día para cubrir costes fijos (240 €/mes) |
| --- | ---: | ---: | ---: |
| A. KMBIO paga todo el procesamiento de Stripe | 0,50 € | **-2,78 €** | nunca |
| A | 1,50 € | -1,78 € | nunca |
| A | 3,00 € | -0,28 € | nunca |
| A | 3,50 € | +0,22 € | 37 |
| A | 4,00 € | +0,72 € | 12 |
| B. el procesamiento lo soporta el vendedor (Stripe fija las tarifas) | 0,50 € | +0,36 € | 23 |
| B | 1,00 € | +0,86 € | 10 |
| B | 1,50 € | +1,36 € | 6 |
| B | 2,00 € | +1,86 € | 5 |

Con la configuración actual lo más probable es A (cobro en la plataforma y transferencia aparte al vendedor), y en A **la tarifa de 0,50 € pierde dinero en cada compra**: solo el cobro con tarjeta de un dorsal de 45 € cuesta unos 0,93 € a KMBIO, más 0,21 € de la transferencia al vendedor, más 2 € al mes por cada vendedor activo (supuesto: una venta por vendedor y mes). La hipótesis de partida («0,25 € para Stripe») no cubre ni el coste fijo de 0,25 € por cobro, porque además hay un 1,5 % del importe. Hay que confirmar con Stripe qué modelo aplica a este flujo y cuánto cuesta un contracargo (dato no publicado en las páginas leídas).

**Conclusión de precio.**
- Si Stripe confirma B (o se pasa el coste del procesamiento al vendedor descontándolo de su cobro): 1,50–2,00 € al comprador deja 1,36–1,86 € por compra y se cubren los costes fijos con 5–6 compras al día.
- Si se confirma A: ni siquiera 3 € del comprador lo cubre. Haría falta repartir, por ejemplo 2 € comprador + 2 € vendedor, o una tarifa en porcentaje. El panel de vendedores (40) pone el rango aceptable de una tarifa de venta en 0,51–4,00 € (mínima resistencia 1,04 €, indiferencia 1,99 €), pero **solo 6 de 40 vendedores publicarían** incluso gratis (15 %), así que cobrar al vendedor añade fricción al lado que ya escasea.

## 2. La escalera

Una sola rama, sin inventar niveles para rellenar:

| nivel | qué incluye | precio a probar |
| --- | --- | ---: |
| Protección | dinero retenido hasta el cambio de titular, reembolso si no llega, soporte en disputas | 1,50 € |
| Protección con garantía en una línea (condición del consejo): «tu dorsal a tu nombre antes del plazo de la carrera o te devolvemos todo, comisión incluida» | lo anterior más devolución de la tarifa | 2,00 € |

Razón para subir de nivel: el comprador que busca dorsal a última hora (el segmento que más pasa por plazos, 7 días para el cambio) paga por la devolución de la tarifa. Esta garantía solo se puede prometer si las cuentas del escenario elegido la soportan: en A no.

## 3. La oferta de apertura

Mantener 0,50 € en las **primeras 100 compras del lanzamiento o hasta el 30 de abril de 2027** (lo que ocurra antes), anunciado como precio de lanzamiento con fecha de fin y sin tachar ningún precio «anterior» que no se haya cobrado. Coste para KMBIO: en el escenario A, unos 2,78 € por compra, es decir, unos 278 € las 100; en B, ganancia positiva. Decidir con la verdad de Stripe antes de prometerlo en público.

## 4. Qué probar con compradores reales

- **Prueba A/B de tarifa** en dos páginas de anuncio (o dos grupos de enlaces compartidos): 1,50 € frente a 2,00 €, con 0,50 € de control si hay tráfico. Métrica: proporción que pasa de «reservar» a pagar. Con menos de unas 50 compras por rama no hay conclusión; se anota como indicio.
- **Preventa o lista de espera** para una carrera concreta agotada con el precio visible, y contar quién deja el correo o paga.
- **Tarifa del vendedor**: probar a 0 € y a 1 € descontado del cobro en un nicho de carreras, y medir cuántos publican.
- Preguntar a 10–15 corredores reales las mismas cuatro preguntas de precio; las del panel son simuladas.

## 5. Objeciones de precio más repetidas (textuales, del panel)

1. «Los 0,50 € de gestión no me asustan, pero yo busco el dorsal más barato y espero a última hora, y aquí el vendedor pone el precio y puede pedir más que el oficial. En el foro y en Telegram ya me muevo sin pagar comisión, así que no tengo un motivo claro para cambiar.» (P052)
2. «Pagar 0,50 € por compra no es mucho, pero tampoco veo por qué lo voy a pagar si ya encuentro dorsales gratis.» (P099)
3. «Lo del dinero retenido es justo lo que busco, y 0,50 € no es nada, pero "tu dinero está protegido" también me lo dijeron la vez que me timaron, y KMBIO no lo conozco de nada.» (P004) *(es una objeción de confianza más que de precio; el panel la repite 32 veces)*

Lo que el panel pide a cambio del dinero: tope del precio del dorsal en el oficial, plazo de cambio de titular visible antes de pagar, opiniones de otros corredores y que el vendedor no vea sus datos personales. Marketing y producto deben responder eso antes que bajar el precio.

*Simulación y estimaciones: ningún dato de este documento es una medición con clientes reales. No es asesoramiento financiero ni legal.*
