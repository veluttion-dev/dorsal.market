# Resumen

**KMBIO** es un mercado online en España donde un corredor que no puede correr vende su dorsal a otro corredor, con el pago retenido hasta que la organización confirma el cambio de titular. Es para corredores populares, sobre todo los que se quedan fuera de las carreras que se agotan.

**Veredicto (calculado por la herramienta, no escrito a mano): No todavía.** Tres de cuatro comprobaciones fallan, y las tres son el mismo problema, el coste de cobrar:

| número | resultado |
| --- | --- |
| Ganancia por compra con la tarifa actual de 0,50 € y KMBIO pagando todo el procesamiento de Stripe (escenario A) | **−2,78 €** por compra |
| Equilibrio | **nunca** (cada compra pierde dinero) |
| Año 1 (rampa estimada de 0,3 a 5 compras al día) | **−5.390 €** de resultado operativo; caja necesaria **8.140 €** con el arranque de 2.750 € |
| Compradores simulados que comprarían | **34 de 100 (34 %)**, por encima del 25 % exigido |

**Lo que hay que cambiar, y con qué skill.** La suposición de que 0,25 € cubren a Stripe es incorrecta: solo el cobro con tarjeta de un dorsal de 45 € cuesta unos 0,93 €, más la transferencia al vendedor y la cuenta Connect. Dos salidas, que dependen de una pregunta que solo Stripe responde (quién paga el procesamiento en este flujo): (1) si lo paga el vendedor (escenario B), 0,50 € dejan +0,36 € por compra y 1,50–2,00 € dejan +1,36 a +1,86 €, con equilibrio entre 5 y 6 compras al día; (2) si lo paga KMBIO (escenario A), hacen falta unos 3,50 € o más repartidos entre comprador y vendedor (`pricing.md`, `cfo.md`). Incluso en el escenario B el primer año sigue perdiendo (−1.652 € a 1,50 €) por una rampa lenta y 240 €/mes de costes fijos, y la caja necesaria es de 4.402 €: justa para un presupuesto de menos de 5.000 €.

**Lo que dicen los paneles y el consejo.**
- **Consejo (3 lentes):** 2 «financiaría si» y 1 «no», media de 4,0. Coinciden en que escrow resuelve una desconfianza real; Monopolio vota no porque sin un acuerdo con organizaciones KMBIO es «invitado en la plataforma de otro».
- **Compradores (100, simulados):** el 34 % compraría. Rechazan por confianza (32 de 66: marca desconocida, sin opiniones) y por hábito (21: WhatsApp del club y Bizum). La tarifa de 0,50 € no les molesta: aceptan hasta unos 3 €.
- **Vendedores (40, simulados):** solo el 15 % publicaría. Es el cuello de botella: demasiado trámite (Stripe, verificación, plazos) para recuperar 30–40 €.
- **Disputas (8 casos simulados):** las dos opciones binarias bastaron en 4 de 8; en los otros 4 el admin habría querido repartir. ~9 minutos de admin por caso.
- **Re-test de la oferta (20 compradores):** con garantía, ficha de carrera y tope de precio a 1,50 €, 8 de 20 compran (40 %); no es comparable de forma estricta con el 34 %, pero indica que subir la tarifa no frena la compra.

**El mayor riesgo.** Que el negocio pague a Stripe más de lo que cobra, y que no haya vendedores suficientes. Plan: preguntar a Stripe esta semana, probar con una carrera piloto y no gastar en anuncios sin 15 anuncios reales.

**Qué necesitáis para empezar.** Entre 4.400 y 8.100 € de caja según el escenario de Stripe, frente a un tope de 5.000 €. La primera prueba es la de `launch.md`: dos semanas, una carrera piloto, lista de espera de compradores y alta de vendedores, con una línea de éxito de 15 vendedores y 50 compradores.

**Lo único que hacer esta semana:** escribir a Stripe para preguntar qué modelo de tarifas aplica a un cobro en la plataforma con transferencia posterior al vendedor, y cuánto cuesta un contracargo. Hasta tener esa respuesta, no se publica ni la tarifa ni la garantía.

*Los compradores y vendedores de los paneles son simulados; las cifras son proyecciones con supuestos marcados como estimación. Los clientes reales y las respuestas de Stripe y de la gestoría los confirman. No es asesoramiento financiero, legal ni fiscal.*
