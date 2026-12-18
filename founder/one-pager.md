# KMBIO · una página

**Veredicto (calculado): No todavía.** Las cifras son de `numbers.json` y `cfo.md`, en euros, sin impuestos.

**El problema.** Cuando una carrera se agota, quien quiere correr compra un dorsal a un desconocido por Bizum, a ciegas. En el foro de compraventa de dorsales más grande hay más de 10.000 hilos, y su hilo fijado contra estafas suma 31.188 visitas (`competitors.md`). Quien no puede correr pierde lo que pagó, porque muchas organizaciones no devuelven la inscripción.

**El cliente.** Corredores populares en España, de 22 a 55 años, que se quedan fuera de las carreras que se agotan, y quienes no pueden correr y quieren recuperar su dinero.

**La oferta y el precio.** Un mercado de dorsales con el pago retenido hasta que la organización confirma el cambio de titular: «Dorsal a tu nombre o te devolvemos todo». Cada anuncio dice antes de pagar si la carrera permite el cambio, hasta cuándo y cuánto cobra. Tarifa hoy: **0,50 € por compra**, que paga el comprador, encima del precio del dorsal. Tarifa recomendada para probar: **1,50 € y 2,00 €** (rango aceptable de los compradores simulados: 0,22–2,99 €).

| número | resultado |
| --- | ---: |
| Ganancia por compra con 0,50 € (KMBIO paga todo el procesamiento de Stripe) | **−2,78 €** |
| Ganancia por compra con 0,50 € (el procesamiento lo paga el vendedor) | **+0,36 €** |
| Ganancia por compra con 1,50 € (el vendedor paga el procesamiento) | **+1,36 €**; equilibrio en **6 compras al día** |
| Resultado operativo del año 1 con 0,50 € | **−5.390 €** (A) / **−2.555 €** (B) |
| Caja necesaria antes de que se pague solo | **8.140 €** (A) / **5.305 €** (B) |
| Compradores simulados que comprarían (100) | **34 %** |
| Vendedores simulados que publicarían (40) | **15 %** |

**La evidencia.** Es simulada, salvo el mapa de competidores, que viene de páginas públicas con enlace.
- *Panel de compradores:* 34 de 100 compran; rechazan por confianza (32 de 66) y hábito (21); no por precio (2).
- *Hueco de mercado:* nadie en España custodia el dinero en la compraventa entre particulares cuando la carrera no lo hace por sí misma; Dorsal Pro (0 % de comisión) deja el pago «directo» y el foro lo hace gratis y sin custodia.
- *Panel de vendedores:* el cuello de botella es la oferta.
- *Disputas simuladas:* 8 casos, ~9 minutos de admin cada uno; las dos opciones (reembolso íntegro o liberar íntegro) no bastan en la mitad.
- *Consejo de tres lentes:* 2 «financiaría si», 1 «no» (Monopolio: sin un acuerdo con organizaciones, el negocio es «invitado en la plataforma de otro»).
- *Prueba real:* ninguna todavía.

**Para qué es el dinero.** 2.750 € de arranque (revisión legal, marca, alta, 1.500 € de lanzamiento) y unos 240 €/mes de costes fijos, todo estimado. El presupuesto es de menos de 5.000 €.

**La petición.** (1) Una respuesta de Stripe sobre quién paga el procesamiento en este flujo y el coste de un contracargo. (2) Aprobar la prueba de `launch.md`: dos semanas, una carrera piloto, éxito con 15 vendedores y 50 compradores. (3) Decidir la tarifa con esas dos respuestas. Si la prueba falla, no se gastan los 1.500 € de lanzamiento.

*Compradores y vendedores simulados; las cifras son proyecciones con supuestos marcados como estimación. No es asesoramiento financiero, legal ni fiscal.*
