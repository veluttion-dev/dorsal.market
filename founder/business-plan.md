# KMBIO · Business plan

**Verdict: Not yet**

- ✗ Each compra (una transaccion con dorsal de 45 EUR de media) LOSES $2.78 before fixed costs.
- ✗ Year 1 operating LOSS: $5,390.
- ✗ Break-even is never reached compra (una transaccion con dorsal de 45 EUR de media)s a day against a capacity of 200.
- ✓ 34 of 100 simulated buyers buy (34%, the bar is 25%).

| key number | |
| --- | ---: |
| Price | $0.50 a compra (una transaccion con dorsal de 45 EUR de media) |
| Profit margin at plan | -876% per compra (una transaccion con dorsal de 45 EUR de media) |
| Break-even | never compra (una transaccion con dorsal de 45 EUR de media)s a day |
| Year 1 operating profit | $-5,390 |
| Startup spend | $2,750 |
| Cash needed before it pays for itself | $8,140 |
| Startup money earned back | not in year 1 |
| Buyer panel | 34 buy · 66 pass |

## The idea

- What it is: an online marketplace in Spain where a runner who can no longer race sells their race bib (dorsal) to another runner, with the payment held in escrow until the bib's official transfer to the buyer's name is confirmed.
- Who it is for: amateur runners in Spain. Sellers: runners who registered for a race (road, half/full marathon, trail, triathlon, etc.) and can't run it (injury, schedule, travel). Buyers: runners who want a place in a race that is sold out or whose registration has closed.
- What it sells, at what price: a protected bib transfer. The seller sets the bib price. KMBIO charges a fixed fee of 0.50 € per transaction: 0.25 € expected to cover Stripe's transaction cost and 0.25 € margin for KMBIO. The buyer pays the fee, on top of the bib price. Today the live site says it charges no fee.
- Where and how: online, all of Spain, web first (mobile app planned later), in Spanish, Catalan, Basque, Galician and English. Buyers find listings on the site (search by race, filters by distance/date/place) and through shared links (WhatsApp, Instagram Stories, TikTok, X, Facebook, Telegram). Delivery: the buyer reserves the bib for 30 minutes and pays by card through Stripe; the money stays in custody; the seller has 7 days to transfer the bib to the buyer's name with the race organiser and upload proof; the buyer confirms and the seller is paid (if the buyer neither confirms nor opens a dispute within 5 days of the proof, the payment is released automatically); if the transfer does not happen, the buyer is refunded; disputes are resolved by the KMBIO team.
- Budget and constraints: bootstrapped, under 5,000 € for the launch. The product (web app + backend: FastAPI, PostgreSQL, Stripe Connect for seller payouts, AWS Cognito login, S3) is already built by a small development team. Sellers must complete Stripe Connect onboarding before selling. Not every race allows bib transfers; the site tells buyers to check that the race allows it before paying.

## Summary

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

## What the board said

### Votación

**2 FUND IF · 1 PASS** · nota media **4,0 / 10**

| Marco | Nota | Voto |
| --- | --- | --- |
| Ofertas | 4 | FUND IF |
| Monopolio | 3 | PASS |
| Producto | 5 | FUND IF |

Memos completos: `board/offers.md`, `board/monopoly.md`, `board/product.md`.

### Riesgos que señalan dos o más miembros (primero)

1. **El paso clave lo controla un tercero: la organización de la carrera.** Los tres lo ponen en primer o segundo lugar. Si la carrera no permite el cambio de titular, lo cobra o lo cierra antes de tiempo, la promesa falla; y hoy la comprobación se le deja al comprador. Monopolio añade que la organización (o su plataforma de inscripción) puede copiar el servicio dentro de su propio checkout.
2. **0,25 € de margen por operación no financian la garantía que se vende.** Ofertas y Monopolio: recuperar 5.000 € a 0,25 € exige unas 20.000 operaciones, antes de soporte, disputas y devoluciones. Además no está confirmado que Stripe cueste 0,25 € fijos en este flujo (si tiene parte porcentual, cada dorsal caro pierde dinero).
3. **Alternativas gratuitas y mercado sin medir.** Ofertas y Monopolio: los corredores ya se pasan dorsales gratis (grupos de club, foros, procesos oficiales de cambio de titular). No se sabe cuántos dorsales se revenden al año en España ni cuántos necesitan a un intermediario.
4. **Demasiada fricción antes del primer valor.** Ofertas y Producto: onboarding de Stripe Connect para un vendedor de una sola vez, perfil completo con DNI del comprador, hasta 12 días hasta cerrar, datos sensibles (incluidos médicos) que llegan a un desconocido.

Solo un miembro: el catálogo vacío al buscar tu carrera como primera impresión y abarcar toda España, cinco idiomas y todos los deportes desde el día uno (Producto); la web dice «sin comisión» mientras el plan cobra 0,50 € (Producto).

### Condiciones (lista para el resto del pack)

- [ ] **Precio por valor, no por coste**: sustituir los 0,50 € fijos por una tarifa de protección que cubra procesamiento, disputas y devoluciones con margen. → `/founder-consumer`, `/founder-pricing`, `/founder-cfo`
- [ ] **Coste real de Stripe Connect** en este flujo (cobro con tarjeta + cuenta conectada + payout) y **tasa de disputas de equilibrio**. → `/founder-cfo`
- [ ] **Transferibilidad visible antes de pagar**: dato por carrera (se permite o no, plazo, tasa de la organización) en cada anuncio; bloquear o avisar en carreras que no lo permiten. → `/founder-competitors` (datos), producto
- [ ] **Garantía en una línea**, financiada por la tarifa («tu dorsal a tu nombre antes del plazo de la carrera o te devolvemos todo, comisiones incluidas»). → `/founder-offer`
- [ ] **Una cabeza de playa**: un nicho (región, serie de carreras o maratones/medias urbanas que se agotan) con catálogo que no salga vacío, antes de toda España. → `/founder-marketing`, `/founder-launch`
- [ ] **Evidencia de mercado**: cifra creíble de reventas al año en España y prueba de que se paga por protección frente a los canales gratis. Si ambas salen débiles, pasa a PASS. → `/founder-competitors`, `/founder-consumer`
- [ ] **Menos fricción**: publicar antes de Stripe (el payout se configura en la primera venta), pedir al comprador solo los datos que su carrera exige, minimizar datos sensibles. → producto, `/founder-ops`
- [ ] **Medir de punta a punta** desde el lanzamiento: tiempo de pago a dorsal a tu nombre, tasa de reembolso y tasa de disputa. → `/founder-launch`
- [ ] **Mensaje de comisión coherente** en toda la web con el modelo real. → producto, `/founder-marketing`
- [ ] (Para levantar el PASS de Monopolio) **acuerdo oficial con al menos una organización o plataforma de inscripción** que haga de KMBIO el canal sancionado de cambio de titular, y **dominio medido de un nicho** antes de expandir. → `/founder-ops`, `/founder-launch`

### Desacuerdos que se mantienen

- Monopolio vota PASS porque, sin un acuerdo con organizaciones, el negocio es «invitado en la plataforma de otro» y copiable; Ofertas y Producto creen que el escrow sí resuelve un problema real de confianza que los canales informales no resuelven, y lo financiarían con condiciones.
- Ofertas cree que el producto ya hecho permite gastar el presupuesto en la oferta; Producto cree que antes hay que recortar alcance (un nicho) y fricción.

### La versión más fuerte que ve el consejo

No es exactamente la que se presentó. La versión fuerte de KMBIO es **el canal seguro de cambio de titular para las carreras que se agotan**, empezando por un nicho concreto (por ejemplo, maratones y medias urbanas con lista de espera): cada anuncio dice antes de pagar si esa carrera permite el cambio, hasta cuándo y cuánto cobra la organización; el comprador paga una tarifa de protección (no 0,50 € simbólicos) que financia una garantía clara de dinero de vuelta; el vendedor publica sin papeleo y configura el cobro solo cuando vende; y el objetivo a medio plazo es que una o varias organizaciones o plataformas de inscripción lo adopten como su canal oficial, convirtiendo al actor que hoy es el mayor riesgo en el foso defensivo.

## The competition

Fuentes públicas leídas el 2026-12-18. Cada dato lleva su enlace. Las citas son literales y cortas; son investigación, no testimonios. Una página no se pudo leer (Miles Republic devolvió 429): lo que se dice de ella sale del resumen de un buscador y se marca así.

### 1. Quién está (de más a menos directo)

| Competidor | Tipo | Precio para el usuario | Custodia del pago | Posicionamiento (literal) |
| --- | --- | --- | --- | --- |
| [Dorsal Pro](https://www.dorsal.pro/) | Directo | 0 € («Publicar es gratis · 0 % de comisión») | **No**: «Vosotros gestionáis el pago directamente» ([/vender](https://www.dorsal.pro/vender)) | «Compra y vende dorsales de carrera en España.» «Sin comisión, sin intermediarios en el pago.» |
| [Foroatletismo, compra-venta de dorsales](https://www.foroatletismo.com/foro/compra-venta-dorsales/) | Directo | 0 €; **reventa limitada al precio oficial** ([normas](https://www.foroatletismo.com/foro/compra-venta-dorsales/47241-normas-y-buenas-pr-cticas-en-el-foro-de-compra-venta-de-dorsales.html)) | No | «Sólo está permitida la compra-venta si la organización permite el cambio de nombre en la inscripción.» |
| [RockTheSport: cambio de titular y Marketplace](https://help.rockthesport.com/es/article/cambio-de-titular-por-parte-del-deportista) | Indirecto (oficial) | Tasa que fija el organizador, fija y/o %; ejemplo 0,50 € + 1 % ([gastos](https://help.rockthesport.com/es/article/gastos-de-gestion-en-cambios-de-titular)) | **Sí, de facto**: «La gestión económica se realiza a través de la plataforma»; el organizador aprueba cada venta | — |
| [Sportmaniacs](https://sportmaniacs.com/en/services/inscription/xiii-15k-nocturna-valencia) | Indirecto (oficial) | Por evento: 5 € ([15K Nocturna Valencia](https://sportmaniacs.com/en/services/inscription/xiii-15k-nocturna-valencia)); 2 € + diferencia de tarifa ([Kangas Mountain](https://sportmaniacs.com/en/services/inscription/ix-kangas-mountain)) | Según evento | — |
| [Miles Swap (Miles Republic)](https://fr.milesrepublic.com/en/organisateurs/revente-dossards) | Indirecto (oficial, Francia) | Reventa al precio de inscripción; gratis de activar para el organizador *(según buscador)* | Sí, dentro de la inscripción | Declara 85 % de dorsales recomprados y mediana de 4 h 30 en 2026 *(según buscador, cifra propia)*. Uso en España no confirmado. |
| Cambio de titular en la web de la carrera ([10K Valencia](https://10kvalencia.com/wp-content/uploads/2026/02/Cesion-de-dorsal.pdf), [Behobia](https://www.behobia-sansebastian.com/en/news/news-on-the-change-of-registration)) | Sustituto | 10K Valencia: 5 € (5K: 4 €), lo paga el nuevo titular; Behobia: devuelve la inscripción menos 5 € | Behobia: el cobro y el reembolso los gestiona la organización | — |
| Grupos de club, WhatsApp, Telegram ([ejemplo en el foro](https://www.foroatletismo.com/foro/compra-venta-dorsales/76395-compro-dorsal-behobia-2024-a.html)) | Sustituto | 0 € | No | — |
| Wallapop | Sustituto | n/d (sin categoría ni flujo de cambio de titular) | No para este caso | — |

Datos de contexto: el subforo de Foroatletismo tiene **10.171 hilos** de compraventa de dorsales ([índice](https://www.foroatletismo.com/foro/compra-venta-dorsales/)); Dorsal Pro dice indexar **12.800 carreras** en **2.088 ciudades** ([sobre nosotros](https://www.dorsal.pro/sobre-nosotros)); el Maratón de Valencia agotó 33.000 dorsales ([ESPN](https://espndeportes.espn.com/espn-run/nota/_/id/12024980/el-maraton-de-valencia-agoto-los-33000-dorsales)) y su edición 2026 pasó a sorteo ([marathons.com](https://www.marathons.com/es/varios/valencia-2026-se-pasa-al-sorteo-para-repartir-los-dorsales_9p2x)), lo que confirma la escasez en las grandes. **No hay cifra pública de dorsales revendidos al año en España**: sigue abierta.

### 2. Rango de precio (lo que paga el usuario por el servicio de traspaso)

- Más bajo: **0 €** (Dorsal Pro, foro, grupos).
- Mediana de los canales oficiales encontrados: **~5 €** de tasa de cambio de titular (10K Valencia 5 €, Behobia 5 €, 15K Nocturna 5 €, Kangas 2 €; Maratón de Madrid 10 € según una fuente no oficial, [dorsal.pro](https://www.dorsal.pro/blog/transferencia-dorsal-maraton-madrid)).
- Más alto: 10 € fijos o un % (RockTheSport permite al organizador cobrar % de la inscripción; un anuncio del foro cita «el 10% de cambio de titularidad» en el Rock 'n' Roll Madrid, [hilo](https://www.foroatletismo.com/foro/compra-venta-dorsales/79608-vendo-dorsal-marat-n-42k-madrid-zurich-rock-n-roll-27-abril-2025-a.html), anecdótico).

Esta tasa oficial **se suma** a cualquier comisión de KMBIO: el comprador de KMBIO pagaría la tasa de la carrera más los 0,50 €.

### 3. Mapa de posicionamiento (texto)

Ejes que importan a este comprador: **protección del dinero** (ninguna ↔ total) y **esfuerzo/fricción** (bajo ↔ alto).

```
                     protección alta
                           │
   RockTheSport/Miles Swap │  KMBIO (custodia + disputa,
   (oficial, 1 clic,       │   pero perfil + Stripe + hasta 12 días)
    solo si el organizador │
    lo activa)             │
 esfuerzo bajo ────────────┼──────────────────── esfuerzo alto
   Grupos / WhatsApp       │  Cambio oficial en la web de la carrera
   Dorsal Pro, foro        │  (trámite, pero el pago entre
   (gratis, sin custodia)  │   particulares queda al aire)
                           │
                     protección nula
```

### 4. Quejas, ordenadas (con enlaces)

Las reseñas públicas son **escasas**: no hay ficha de Dorsal Pro en Trustpilot ni en tiendas de apps (búsqueda sin resultados), así que todos los temas son *finos* (menos de tres fuentes independientes salvo el primero).

1. **Estafas al pagar a un desconocido** (tema principal). Hilo fijado «Cuidado con las estafas (no pongáis el número de telf)», 27 respuestas y 31.188 visitas ([hilo](https://www.foroatletismo.com/foro/compra-venta-dorsales/80305-cuidado-con-las-estafas-no-pong-el-n-mero-de-telf.html)); un usuario: «a mí me ha estafado un usuario… con un dorsal de la maratón de San Sebastián» ([pág. 2](https://www.foroatletismo.com/foro/compra-venta-dorsales/80305-cuidado-con-las-estafas-no-pong-el-n-mero-de-telf-2.html)); otro avisa de un teléfono que vende dorsales de la MM de Bilbao y «también es una estafa». Patrones de estafa generales en segunda mano: comprobantes falsos y falsos compradores ([Genbeta](https://www.genbeta.com/a-fondo/estas-estafas-comunes-wallapop-como-evitarlas-denunciarlas)).
2. **Reventa con ánimo de lucro mal vista y sancionada** (fino). Hilo fijado «RECORDATORIO: No se puede hacer negocio con la venta de dorsales» ([hilo](https://www.foroatletismo.com/foro/compra-venta-dorsales/63739-recordatorio-no-se-puede-hacer-negocio-con-la-venta-de-dorsales.html)); el foro expulsa a quien vende por encima del precio oficial ([normas](https://www.foroatletismo.com/foro/compra-venta-dorsales/47241-normas-y-buenas-pr-cticas-en-el-foro-de-compra-venta-de-dorsales.html)).
3. **Correr con dorsal ajeno sin traspaso: riesgo legal y de descalificación** (fino). El Maratón de Valencia incluye acciones legales contra quien corra con dorsal de otro sin completar la cesión ([valencianews](https://valencianews.es/deportes/maraton-valencia-anuncia-en-su-reglamento-nuevas-medidas-legales-contra-falsificadores-y-tramposos/)); en Europa, algunas carreras declaran fraudulenta la reventa fuera de su bolsa oficial ([Marathon de la Liberté](https://www.marathondelaliberte.fr/en/bourse-aux-dossards-2026/)).
4. **Plazos que se cierran antes de la carrera** (fino). El 10K Valencia cerró la cesión el 10-12-2026 para una carrera de 2027 ([PDF](https://10kvalencia.com/wp-content/uploads/2026/02/Cesion-de-dorsal.pdf)); Barcelona deja de aceptar cambios unas semanas antes ([dorsal.pro](https://www.dorsal.pro/blog/transferencia-dorsal-maraton-barcelona)).

### 5. El hueco

**Nadie en España custodia el dinero en una compraventa entre particulares cuando la carrera no lo hace por sí misma.** Dorsal Pro y el foro dejan el pago «directo» y su queja número uno son las estafas; los canales oficiales (RockTheSport, Sportmaniacs, la web de la carrera) sí mueven el dinero, pero solo en las carreras cuyo organizador lo activa y sin escaparate común para buscar entre carreras. El hueco defendible es estrecho y concreto: **las carreras que permiten el cambio de titular pero no tienen marketplace oficial**, con un escaparate único, transferibilidad y plazo visibles antes de pagar, y el dinero retenido hasta el cambio.

Dos límites que la evidencia impone al hueco:

- **El precio**: el canal con más volumen prohíbe revender por encima del precio oficial y la comunidad ve mal el lucro. KMBIO deja al vendedor fijar el precio libremente; un tope al precio oficial (más la tasa de cambio) sería coherente con el mercado y con las carreras.
- **La competencia gratuita**: Dorsal Pro ofrece el mismo escaparate a 0 €. KMBIO solo gana si la custodia se percibe como valor, y por eso una comisión simbólica no la diferencia ni la financia.

### 6. La amenaza

- **Las plataformas de inscripción** (RockTheSport ya tiene «Marketplace» con cobro automático; Miles Swap lo ofrece gratis al organizador en Francia) pueden cubrir el hueco carrera a carrera en cuanto el organizador active la opción. Son las que pueden copiar más rápido, porque ya tienen la inscripción y el pago.
- **Dorsal Pro** podría añadir pago con custodia (por ejemplo, con Stripe Connect) y ya tiene catálogo de carreras, SEO y prensa ([Diario Siglo XXI](https://www.diariosigloxxi.com/texto-diario/mostrar/6023923/dorsales-agotados-dorsalpro-plataforma-conseguir-plaza-carreras-demandadas-espana)).
- **Nombre**: «dorsal.pro» y «Dorsal Pro» se parecen al antiguo nombre de este proyecto (dorsal.market); el cambio a KMBIO evita esa confusión.

## The buyer panel

**34 buy · 66 pass** (34% buy) out of 100 simulated buyers. Seed 718566, so the same cards can be dealt again.

These are simulated buyers, not customers. Use this to find objections and weak spots, then confirm the big ones with real people before you spend.

### By segment

| group | buyers | buy rate |
| --- | ---: | ---: |
| Viaja a las carreras grandes (Valencia, Behobia, Sevilla) | 10 | 50% |
| Trail o triatlón | 15 | 33% |
| Maratoniano con objetivo de marca | 30 | 33% |
| Corredor popular de asfalto (10K a media maratón) | 45 | 31% |

### By buying behaviour

| group | buyers | buy rate |
| --- | ---: | ---: |
| Se queda fuera de las agotadas | 20 | 75% |
| Desconfiado tras una estafa | 10 | 50% |
| Todo desde el móvil | 10 | 40% |
| Cazador de gangas | 15 | 27% |
| Planificador | 15 | 20% |
| Compra por el grupo del club | 20 | 15% |
| Lee las opiniones | 10 | 0% |

### By income

| group | buyers | buy rate |
| --- | ---: | ---: |
| under $30,000 | 33 | 45% |
| $44,000 and up | 34 | 32% |
| $30,000 to $44,000 | 33 | 24% |

### Why they pass

| reason | buyers | in their words |
| --- | ---: | --- |
| trust | 32 | "Lo del dinero retenido es justo lo que busco, y 0,50 € no es nada, pero «tu dinero está protegido» también me lo dijeron la vez que me timaron, y KMBIO no lo conozco de nada. Además, para Valencia o Behobia busco el dorsal a última hora, y 7 días para el cambio más mi comprobación es demasiado margen con la carrera encima." (P004) · "No conozco KMBIO y no veo ninguna opinión de otros corredores; no meto la tarjeta en una web nueva sin eso. Además ya sé lo lío que es el cambio de titular, y 7 días más la comprobación con la carrera es mucho si la prueba está cerca." (P008) |
| habit | 21 | "Cuando necesito un dorsal lo pido en el WhatsApp del club y pago por Bizum a alguien que conozco, gratis y sin perfiles ni esperas de 7 días. Los 0,50 € no me molestan, pero no tengo motivo para salir del grupo mientras funcione." (P005) · "Cuando necesito un dorsal lo pido en el WhatsApp del club y pago por Bizum a alguien que conozco, al precio oficial y sin líos. Este mes no tengo ninguna carrera agotada sin cubrir, así que no tengo motivo para meterme en una web que no conozco." (P007) |
| need | 8 | "Yo me inscribo con meses de antelación por la vía oficial, así que casi nunca me quedo sin dorsal; esta semana no tengo ninguna carrera agotada que necesite. Y la vez que cedí uno, el cambio de titular fue un lío, así que no me apetece meterme en otro." (P003) · "Yo me inscribo con meses de antelación por la vía oficial, así que este mes no tengo ninguna carrera agotada que necesite. Lo guardaría como plan B, pero no lo usaría ahora." (P011) |
| timing | 3 | "Yo compro a última hora, cuando los vendedores bajan el precio, y si el vendedor tiene hasta 7 días para hacer el cambio me puedo quedar sin dorsal a mi nombre a pocos días de la carrera, con el hotel y el viaje ya pagados. Los 0,50 € me dan igual; lo que no me cuadra es el plazo." (P029) · "Yo compro el dorsal a última hora, cuando la gente lo regala casi, y lo pillo en el grupo del club o con el cambio oficial de la carrera sin pagar nada extra. Si el vendedor tiene hasta 7 días para el cambio, a mí a tres días de la carrera no me sirve." (P039) |
| price | 2 | "Los 0,50 € de gestión no me asustan, pero yo busco el dorsal más barato y espero a última hora, y aquí el vendedor pone el precio y puede pedir más que el oficial. En el foro y en Telegram ya me muevo sin pagar comisión, así que no tengo un motivo claro para cambiar." (P052) · "Yo el dorsal lo busco en el foro y en los grupos de Telegram, y ahí no pago gestión a nadie. Pagar 0,50 € por compra no es mucho, pero tampoco veo por qué lo voy a pagar si ya encuentro dorsales gratis." (P099) |

### Why they buy

| reason | buyers | in their words |
| --- | ---: | --- |
| trust | 18 | "Para Valencia o Behobia, 0,50 € es nada si mi dinero no le llega al vendedor hasta que el dorsal está a mi nombre; en el foro he visto demasiados Bizums a ciegas. Eso sí, seguiría comparando y esperaría a última hora para pillar el dorsal más barato." (P020) · "Si me quedo fuera de una media agotada, prefiero pagar 0,50 € y que el dinero quede retenido que mandar un Bizum a un desconocido del grupo del club. Lo usaría para una carrera concreta, no para curiosear." (P023) |
| need | 16 | "Me quedo fuera de las agotadas casi siempre y ya ando buscando dorsal en foros y grupos, donde me la juego a que me timen; 0,50 € para que el dinero quede retenido hasta que el dorsal esté a mi nombre me compensa, si encuentro ahí la carrera que quiero." (P001) · "Esta temporada me he quedado fuera de una carrera que se agotó en horas y en el foro ya me la han intentado colar con Bizum por adelantado. Por 0,50 € que el dinero quede retenido hasta que el dorsal esté a mi nombre me compensa, si encuentro mi carrera ahí." (P002) |

### What would flip a no

- Que se me escape una carrera que de verdad quiero hacer (un trail o triatlón agotado) y que la organización confirme que acepta el cambio, con mis datos tratados solo por KMBIO y la carrera, no por el vendedor.
- Ver opiniones reales de otros corredores que hayan comprado para Valencia o Behobia por KMBIO, y que la carrera aparezca confirmada como que permite el cambio de titular con un plazo claro antes de que yo pague.
- Que el precio del dorsal tenga un tope en el precio oficial de inscripción y que KMBIO se encargue o me guíe en el cambio de titular, porque cuando lo hice yo fue un lío; y que en el club no haya nadie que venda esa carrera.
- Que el precio quede limitado al de la inscripción oficial y que se vea claramente en el anuncio, y que me pase lo de quedarme sin dorsal para un maratón objetivo y nadie del club lo tenga.
- Ver valoraciones reales de corredores de trail que hayan comprado con KMBIO y que el cambio se hiciera en uno o dos días.
- Que el precio esté limitado al oficial de la inscripción y que alguna carrera conocida lo anuncie como vía de cambio de dorsal.
- Que una carrera que quiero correr esté agotada, que nadie del club tenga dorsal y que me garanticen el cambio de titular en pocos días.
- Quedarme fuera de una carrera que de verdad quiero correr y que KMBIO limite el precio al oficial de inscripción.
- Que KMBIO no deje vender por encima del precio oficial y que se vea claro que funciona con compras de última hora, a pocos días de la carrera.
- Quedarme fuera de un maratón objetivo agotado sin nadie del club que venda dorsal, y que KMBIO me demuestre que el cambio se hace por la vía oficial de la organización.
- Que en mi club no saliera nadie con dorsal para una carrera que de verdad quiero hacer, y que KMBIO me garantizara el cambio de titular en 48 horas o me devolviera el dinero al momento.
- Que me lo recomiende alguien de mi club que ya haya comprado y recuperado su dinero o recibido el dorsal sin problemas, o que la propia organización de la carrera aparezca avalando KMBIO para el cambio de titular.

Buyers say they would buy **1.0 times** in the first month on average.

100 buyers gave all four price answers. Run founder-pricing's van_westendorp.py on the answers folder.

## Pricing

Todas las cifras en euros (las herramientas imprimen «$» por defecto; léase €). Precio hoy: 0,50 € por compra, pagado por el comprador, encima del precio del dorsal.

### 1. El precio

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

### 2. La escalera

Una sola rama, sin inventar niveles para rellenar:

| nivel | qué incluye | precio a probar |
| --- | --- | ---: |
| Protección | dinero retenido hasta el cambio de titular, reembolso si no llega, soporte en disputas | 1,50 € |
| Protección con garantía en una línea (condición del consejo): «tu dorsal a tu nombre antes del plazo de la carrera o te devolvemos todo, comisión incluida» | lo anterior más devolución de la tarifa | 2,00 € |

Razón para subir de nivel: el comprador que busca dorsal a última hora (el segmento que más pasa por plazos, 7 días para el cambio) paga por la devolución de la tarifa. Esta garantía solo se puede prometer si las cuentas del escenario elegido la soportan: en A no.

### 3. La oferta de apertura

Mantener 0,50 € en las **primeras 100 compras del lanzamiento o hasta el 30 de abril de 2027** (lo que ocurra antes), anunciado como precio de lanzamiento con fecha de fin y sin tachar ningún precio «anterior» que no se haya cobrado. Coste para KMBIO: en el escenario A, unos 2,78 € por compra, es decir, unos 278 € las 100; en B, ganancia positiva. Decidir con la verdad de Stripe antes de prometerlo en público.

### 4. Qué probar con compradores reales

- **Prueba A/B de tarifa** en dos páginas de anuncio (o dos grupos de enlaces compartidos): 1,50 € frente a 2,00 €, con 0,50 € de control si hay tráfico. Métrica: proporción que pasa de «reservar» a pagar. Con menos de unas 50 compras por rama no hay conclusión; se anota como indicio.
- **Preventa o lista de espera** para una carrera concreta agotada con el precio visible, y contar quién deja el correo o paga.
- **Tarifa del vendedor**: probar a 0 € y a 1 € descontado del cobro en un nicho de carreras, y medir cuántos publican.
- Preguntar a 10–15 corredores reales las mismas cuatro preguntas de precio; las del panel son simuladas.

### 5. Objeciones de precio más repetidas (textuales, del panel)

1. «Los 0,50 € de gestión no me asustan, pero yo busco el dorsal más barato y espero a última hora, y aquí el vendedor pone el precio y puede pedir más que el oficial. En el foro y en Telegram ya me muevo sin pagar comisión, así que no tengo un motivo claro para cambiar.» (P052)
2. «Pagar 0,50 € por compra no es mucho, pero tampoco veo por qué lo voy a pagar si ya encuentro dorsales gratis.» (P099)
3. «Lo del dinero retenido es justo lo que busco, y 0,50 € no es nada, pero "tu dinero está protegido" también me lo dijeron la vez que me timaron, y KMBIO no lo conozco de nada.» (P004) *(es una objeción de confianza más que de precio; el panel la repite 32 veces)*

Lo que el panel pide a cambio del dinero: tope del precio del dorsal en el oficial, plazo de cambio de titular visible antes de pagar, opiniones de otros corredores y que el vendedor no vea sus datos personales. Marketing y producto deben responder eso antes que bajar el precio.

*Simulación y estimaciones: ningún dato de este documento es una medición con clientes reales. No es asesoramiento financiero ni legal.*

## The offer

**Nombre de la oferta: «Dorsal a tu nombre o te devolvemos todo»** (protección de KMBIO). El producto es el mismo; lo que cambia es lo que se promete y se enseña antes de pagar. Todas las cifras en euros.

### 1. Lista de problemas (en palabras del comprador y del vendedor)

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

### 2. Soluciones, valoradas y recortadas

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

### 3. La pila

- **Núcleo (por el resultado):** corres la carrera agotada con el dorsal a tu nombre, o recuperas todo tu dinero.
- **Bonus 1 «Ficha de la carrera»:** antes de pagar ves si se puede ceder, hasta cuándo y cuánto cobra la organización. Mata el problema 2 y 3.
- **Bonus 2 «Precio justo»:** el vendedor no puede pasar del precio oficial; lo ves en el anuncio. Mata el problema 4 y la objeción de precio de los cazadores de gangas.
- **Bonus 3 «Plazo corto cuando hay prisa»:** 3 días en carreras a menos de 15 días. Mata el problema 9.
- **Garantía:** devolución total, tarifa incluida, si el dorsal no está a tu nombre en plazo. Coste modelado con la herramienta del CFO en el escenario B (procesamiento a cargo del vendedor): con la tarifa a 1,50 € y reembolsos del 15 % (estimación, 3 veces la base), cada compra deja **1,27 €** en lugar de 1,36 € y el equilibrio pasa de 6 a 7 compras al día (`cfo/B-garantia-15-1.50.md`). En el escenario A (KMBIO paga todo el procesamiento) **la garantía no es asumible**, porque ya pierde dinero con la tarifa de 1,50 €: no prometerla hasta confirmar con Stripe.
- **Urgencia y escasez:** no se inventa ninguna. La única real es que cada carrera tiene fecha límite de cambio, que ya está en la ficha.
- **Lado vendedor (no se ha vuelto a probar):** publicar gratis y sin Stripe, configurar el cobro cuando vende, cobrar dentro de pocos días de la confirmación. Es la condición del consejo de «menos fricción»; el panel de vendedores dice que solo 6 de 40 publicarían, así que es el cuello de botella.

### 4. Valoración con la ecuación de valor (1–10)

Estimación mía, no medida: se apoya en lo que dicen los paneles, pero son dos juicios y no un dato.

| elemento | antes | después | qué lo mueve |
| --- | ---: | ---: | --- |
| Resultado soñado (correr la carrera agotada) | 8 | 8 | no cambia: es el producto |
| Probabilidad percibida de conseguirlo | 4 | 6 | ficha de la carrera, tope de precio, garantía con devolución de tarifa. Sin opiniones reales no pasa de 6 |
| Tiempo hasta el resultado | 5 | 6 | plazo corto cuando hay prisa; sigue dependiendo de la organización |
| Esfuerzo y sacrificio | 5 | 6 | datos limitados al vendedor; sigue haciendo falta perfil completo y el cambio lo hace el vendedor |

### 5. Re-test con 20 compradores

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

### 6. Qué hacer con esto

1. Construir en este orden: ficha por carrera con plazo y tasa, tope en el precio oficial, devolución de la tarifa en los reembolsos, plazo corto cerca de la carrera, datos limitados al vendedor.
2. Confirmar con Stripe quién paga el procesamiento antes de prometer la garantía.
3. Conseguir las primeras 20–30 compras de verdad en un nicho y publicar valoraciones reales solo cuando existan.
4. Probar con personas reales el pitch de 1,50 € (ver `pricing.md`).

*Simulación. Las valoraciones de la ecuación son estimaciones. No es asesoramiento legal: una garantía de devolución y los textos de precio deben cumplir la normativa española de consumidores y comercio electrónico.*

## The numbers

Las cifras están en euros (la herramienta imprime «$»). Las que no son precios públicos de Stripe ni decisiones tuyas son **estimaciones** marcadas en `numbers.json` y `cfo-sources.md`.

- **El margen.** Con 0,50 € de tarifa y KMBIO pagando todo el procesamiento de Stripe (escenario base A), cada compra **pierde 2,78 €** y no hay punto de equilibrio. Si el procesamiento lo soporta el vendedor (escenario B, `cfo/numbers-B-stripe-controla.json`), cada compra deja **0,36 €** y hacen falta 23 compras al día para cubrir los 240 €/mes de costes fijos estimados.
- **La línea a vigilar.** Quién paga a Stripe. En A, el cobro con tarjeta de un dorsal de 45 € cuesta 0,93 € (1,5 % + 0,25 € sobre 45,50 €), la transferencia al vendedor 0,21 € y la cuenta Connect activa 2 € al mes (supuesto: una venta por vendedor activo y mes). Prueba: a 3,00 € de tarifa A sigue perdiendo 0,28 € por compra; a 3,50 € gana 0,22 €; a 4,00 €, 0,72 €. En B, 1,50 € deja 1,36 € por compra y el equilibrio baja a 6 compras al día (`cfo/A-*.md` y `cfo/B-*.md`).
- **Caja.** Con el plan de rampa estimado (de 0,3 a 5 compras/día en 12 meses) y 0,50 €: pérdida operativa de 5.390 € en el año 1 (A) o 2.555 € (B), y **hace falta caja de 8.140 € (A) o 5.305 € (B)** incluyendo 2.750 € de arranque. El presupuesto de partida es menor de 5.000 €: solo cuadra con B y una tarifa de al menos 1,00 € (caja de 4.853 €), o con A recortando el arranque y los costes fijos.
- **Tres formas de mejorar el margen.** (1) Pasar el procesamiento al vendedor o confirmar con Stripe el modelo en que lo paga: de -2,78 € a +0,36 € por compra. (2) Subir la tarifa del comprador de 0,50 € a 1,50–2,00 € dentro del rango que el panel acepta: +1,00 a +1,50 € por compra. (3) Reducir disputas con criterios publicados y tercera resolución parcial (resumen de disputas): el coste estimado de 0,14 € por compra depende de una tasa del 3 %, que es un supuesto sin medir.
- **Condiciones del consejo sobre dinero** (`board.md`): precio por valor, no por coste → **no cumplida** (0,50 € no cubre el coste en A); coste real de Stripe Connect → **parcialmente cumplida** (tarifas públicas leídas, modelo y contracargo por confirmar con Stripe); tasa de disputas de equilibrio → una disputa de 9 minutos cuesta unos 3 € de admin (20 €/h, estimación): con 0,50 € de tarifa, una disputa por cada 6 compras o más anula toda la tarifa; con la tasa supuesta del 3 % (una por 33 compras) el coste es 0,09 € por compra. La tasa real hay que medirla desde el lanzamiento.
- **Lo que solo tú sabes y falta:** factura real de infraestructura AWS, coste de la asesoría, y la respuesta de Stripe sobre el modelo de tarifas. No es asesoramiento financiero, fiscal ni legal: que una gestoría revise la estructura, los impuestos (el IVA no está incluido en estas cifras) y las obligaciones de una plataforma que retiene fondos antes de mover dinero.

---

## Unit economics: KMBIO - marketplace de dorsales con escrow (escenario base: KMBIO paga todo el coste de Stripe)

Every number below comes from the input file. Nothing is looked up or guessed.

### One compra (una transaccion con dorsal de 45 EUR de media)

| line | per compra (una transaccion con dorsal de 45 EUR de media) |
| --- | ---: |
| Price | $0.50 |
| Stripe: cobro con tarjeta EEE, 1,5 % + 0,25 EUR sobre dorsal + comision (45,50 EUR) [supuesto: dorsal medio 45 EUR] | -$0.93 |
| Stripe Connect: transferencia al vendedor, 0,25 % + 0,10 EUR sobre 45 EUR | -$0.21 |
| Stripe Connect: cuenta activa del vendedor, 2 EUR al mes [supuesto: 1 venta por vendedor activo y mes] | -$2.00 |
| Disputas y reembolsos: 3 % de compras x 9 min de admin a 20 EUR/h (0,09) + 5 % reembolsos x comision Stripe no devuelta (0,05) [estimacion] | -$0.14 |
| **Contribution** (what each compra (una transaccion con dorsal de 45 EUR de media) leaves to pay the fixed costs) | **-$2.78** (-556%) |

### The margin that matters

Fixed costs: $240 a month (Infraestructura AWS (base de datos, servidor, S3, Cognito) [estimacion, pendiente de la factura real del equipo] $120, Dominio, correo transaccional, monitorizacion de errores [estimacion] $40, Gestoria / asesoria [estimacion] $80).

- **Break-even: never (each unit loses money) compra (una transaccion con dorsal de 45 EUR de media)s a day.** Below that you lose money every month.
- **Profit margin at your plan** (5 a day): **-876%** of every sale, after every cost.
- Capacity: 200 a day.

### Year 1, month by month

| month | compra (una transaccion con dorsal de 45 EUR de media)s a day | revenue | profit | cumulative (after $2,750 startup) |
| ---: | ---: | ---: | ---: | ---: |
| 1 | 0 | $4 | -$265 | -$3,015 |
| 2 | 0 | $8 | -$282 | -$3,297 |
| 3 | 1 | $12 | -$307 | -$3,603 |
| 4 | 1 | $18 | -$340 | -$3,944 |
| 5 | 2 | $24 | -$373 | -$4,317 |
| 6 | 2 | $33 | -$423 | -$4,740 |
| 7 | 3 | $45 | -$490 | -$5,231 |
| 8 | 4 | $52 | -$532 | -$5,763 |
| 9 | 4 | $52 | -$532 | -$6,294 |
| 10 | 4 | $60 | -$574 | -$6,868 |
| 11 | 4 | $68 | -$615 | -$7,483 |
| 12 | 5 | $75 | -$657 | -$8,140 |

- **Year 1 operating profit: -$5,390** on $452 of revenue.
- After the $2,750 startup spend: -$8,140.
- Startup money earned back: not within year 1.
- Cash you need before it pays for itself: **$8,140**.

### What if

| scenario | margin at plan | break-even a day | year 1 profit |
| --- | ---: | ---: | ---: |
| Base plan | -876% | never | -$5,390 |
| Price -10% | -984% | never | -$5,435 |
| Volume -20% | -956% | never | -$4,888 |
| Unit costs +15% | -974% | never | -$5,835 |

### Red flags

- Each unit loses money before rent and salaries: the price is below the variable cost.
- Break-even needs inf compra (una transaccion con dorsal de 45 EUR de media)s a day but capacity is 200.
- Year 1 loses money on operations (-$5,390).
- The startup spend is not earned back within year 1.

## Marketing

Todo lo de abajo parte de los paneles (compradores 100, vendedores 40), de `competitors.md`, de `offer.md`, `pricing.md` y `cfo.md`. Las cifras de coste de publicidad son estimaciones mías y se marcan: ningún precio de anuncio se ha consultado en una plataforma. Importes en euros. Fecha de lanzamiento propuesta: **lunes 1 de marzo de 2027**, solo si antes se cumplen las condiciones de `launch.md` (respuesta de Stripe, ficha por carrera y tope de precio construidos, una carrera piloto con anuncios reales). Si no, la fecha se mueve; el calendario va relativo a ese día (L).

### 1. Qué dice la evidencia

- **Compran más:** «Se queda fuera de las agotadas» (75 %, 20 compradores), «Desconfiado tras una estafa» (50 %, 10), «Viaja a las carreras grandes» (50 %, 10; poca muestra), «Todo desde el móvil» (40 %, 10). Por debajo, «Cazador de gangas» 27 %, «Planificador» 20 %, «Compra por el grupo del club» 15 % y «Lee las opiniones» 0 % (10).
- **Por qué pasan:** confianza (32 de 66 noes: marca desconocida, sin opiniones), hábito (21: WhatsApp del club y Bizum), necesidad (8), plazo (3), precio (2).
- **Qué pide cada uno para cambiar de idea:** valoraciones reales, tope en el precio oficial, plazo del cambio visible antes de pagar, que lo avale una carrera o un club.
- **El hueco** (`competitors.md`): nadie custodia el pago entre particulares cuando la carrera no lo hace. La queja número uno de los foros son las estafas (hilo fijado con 31.188 visitas). Dorsal Pro dice «sin comisión, sin intermediarios en el pago».
- **Cuello de botella:** solo 6 de 40 vendedores simulados publicarían. Con pocos anuncios, los anuncios a compradores se desperdician.

### 2. Posicionamiento

Plantilla: *Para <segmento que más compra>, que <su problema en sus palabras>, <negocio> es <categoría> que <hueco>, a diferencia de <alternativa más cercana>.*

1. **(Recomendada)** Para el corredor que se queda fuera de las carreras que se agotan y acaba pagando un Bizum a un desconocido, KMBIO es el canal de cambio de dorsal que retiene tu dinero hasta que el dorsal está a tu nombre, a diferencia de los grupos y los foros, donde pagas primero y rezas.
2. Para el que viaja a una carrera grande y no puede arriesgar el hotel, KMBIO te dice antes de pagar si esa carrera permite el cambio, hasta cuándo y cuánto cobra la organización, a diferencia de un anuncio suelto que no te cuenta nada.
3. Para el que no puede correr y no quiere perder lo que pagó, KMBIO es la forma de recuperar tu dinero sin fiarte de un desconocido: cobras cuando el dorsal ya está a nombre del comprador.

**Por qué la 1.** Es el segmento de mayor compra y el motivo que más aparece entre quienes sí compran («en los grupos de Telegram ya he visto a gente a la que le cobran de más o que desaparece con el dinero»). La 2 usa la objeción más repetida («¿y si la carrera no permite el cambio?») y es la que mejor diferencia de Dorsal Pro. La 3 es para captar vendedores y se usa en el canal de oferta, no en el de compradores.

### 3. Canales

Se empieza con tres; los demás se descartan por ahora.

| canal | por qué encaja | coste aproximado | cómo se sabe que funcionó |
| --- | --- | --- | --- |
| **Foros y grupos de la propia comunidad** (Foroatletismo, grupos de carreras, Telegram), participando con nombre de KMBIO y diciéndolo | Es donde ya se compran dorsales y donde se queja de las estafas; el foro expulsa por vender por encima del oficial, así que el tope de precio es afín a sus normas | tiempo propio (0 € en dinero); respetar las normas de cada foro, que a menudo prohíben publicidad | anuncios publicados y visitas desde el enlace con etiqueta de campaña |
| **Instagram y TikTok: contenido orgánico + pequeños creadores y clubes de running** (colaboración declarada como tal) | Los corredores populares siguen las carreras por Instagram stories (tarjeta del panel); la propia web ya genera la imagen de story para compartir un dorsal | 400 € en total (estimación) | anuncios compartidos desde el botón «compartir», altas de vendedores desde esos enlaces |
| **Anuncios de pago segmentados por interés en running** (Meta), solo sobre la carrera piloto, solo cuando hay oferta (ver §5) | Permite llegar a quien ya sigue esa carrera | 600 € (estimación; precio por clic sin comprobar) | coste por compra pagada; se corta si supera el límite de §5 |
| *No se hace por ahora:* ferias del corredor y carteles en carreras (sin presupuesto ni contactos), Google Ads de búsqueda («comprar dorsal»: sin volumen que justifique el gasto), email frío a organizadores (es un paso de `ops.md`, no de marketing de consumo) | | | |

### 4. Calendario de 30 días (L = 1 de marzo de 2027; de L−14 a L+16)

**Antes: oferta (cerrar la oferta antes de pedir compradores)**

| día | canal | acción |
| --- | --- | --- |
| L−14 (15 feb) | producto | Carrera piloto elegida (una de las que se agotan y cuya organización permite el cambio, comprobado por escrito). Ficha de la carrera lista |
| L−13 a L−10 | comunidad | Contactar uno a uno con 20–30 corredores que ya intentan vender dorsal de esa carrera en foros y grupos: ofrecerles publicar gratis y cobrar cuando el dorsal esté a nombre del comprador. Objetivo: 15 anuncios reales |
| L−9 | Instagram/TikTok | Primer vídeo: «Cómo funciona el pago retenido en 30 segundos» (hook 1) |
| L−7 | comunidad | Mensaje en un foro: qué es KMBIO, qué cobra, qué no puede hacer (honestidad sobre que es nueva) |
| L−5 | Instagram | Carrusel «Antes de pagar un dorsal, esto debería decirte el anuncio» (ficha de la carrera) (hook 2) |
| L−3 | creador/club | Publicación de colaboración declarada con un club o creador de la carrera piloto |
| L−1 | todos | Aviso: abrimos mañana; solo la carrera piloto |

**Lanzamiento**

| día | canal | acción |
| --- | --- | --- |
| L (1 mar) | todos | Abrimos con la carrera piloto. Precio de lanzamiento según `pricing.md` (sin tachar ningún «precio anterior»), con fecha de fin |
| L+1 | Instagram stories | Compartir el primer anuncio real con el botón «compartir» (la web genera la imagen) |
| L+2 | comunidad | Responder todas las dudas públicas en el hilo del foro |
| L+3 | TikTok | «Qué pasa si el vendedor no hace el cambio» (hook 4), explicando el reembolso |
| L+5 | anuncios | Primer anuncio de pago a quien sigue la carrera, si hay al menos 15 anuncios activos |
| L+7 | Instagram | «Una semana: cuántos anuncios hay y cuántos cambios de titular se completaron» (solo cifras reales) |
| L+9 | comunidad | Pedir a los primeros compradores que quieran dejar una valoración real (nunca inventarla ni pagarla) |
| L+10 | contenido | Detrás de las cámaras: cómo revisamos cada compra a mano |
| L+12 | creador | Segunda colaboración declarada |
| L+14 | todos | Balance de las dos primeras semanas, con cifras honestas, incluidas las que salieron mal |
| L+16 | decisión | Revisión de los tres números de §5: seguir, cambiar o parar |

**Cuando no haya nada nuevo que decir:** el seguimiento de un cambio real (con permiso), una explicación de por qué cada carrera tiene un plazo y quién lo fija, la normativa de cada organización resumida, el avance en el catálogo.

#### Diez ganchos (cada uno responde a un motivo del panel)

Los ganchos son frases de publicidad de KMBIO, no citas de compradores simulados.

1. **(Confianza)** «En el foro pagas primero y rezas. Aquí tu dinero no sale hasta que el dorsal está a tu nombre.» *(vídeo, apertura de 3 segundos)*
2. **(Transferibilidad)** «Antes de pagar un dorsal, ¿sabes si la carrera deja cambiar el titular? Nosotros te lo decimos en cada anuncio.» *(titular de anuncio)*
3. **(Precio)** «Aquí nadie te cobra más que la inscripción oficial.» *(story)*
4. **(Falla el cambio)** «¿Y si el vendedor no hace el cambio? Te devolvemos todo, incluida nuestra tarifa.» *(vídeo; solo si se confirma el escenario B de `cfo.md`)*
5. **(Marca nueva)** «Somos nuevos. Por eso las primeras compras las mira una persona del equipo, una a una.» *(post)*
6. **(Última hora)** «La carrera es en 10 días: el plazo para el cambio baja a 3.» *(story)*
7. **(Datos)** «El vendedor solo ve lo que la organización pide para el cambio.» *(carrusel)*
8. **(Vendedor)** «No puedes correr y la organización no te devuelve nada: publica gratis y cobra cuando el dorsal esté a nombre del comprador.» *(anuncio al vendedor)*
9. **(Hábito)** «El WhatsApp del club sigue siendo gratis. Para el día que no hay nadie en el club que tenga ese dorsal, aquí está KMBIO.» *(post; no ataca el grupo)*
10. **(Necesidad)** «Esta carrera se agotó. Aquí hay dorsales de gente que ya no puede correr.» *(solo con anuncios reales activos)*

### 5. Presupuesto y números

**Reparto del presupuesto de lanzamiento (1.500 € que ya están en `numbers.json` como arranque):**

| partida | importe |
| --- | ---: |
| Anuncios de pago (Meta) a la carrera piloto | 600 € |
| Colaboraciones declaradas con clubes y pequeños creadores | 400 € |
| Materiales: vídeos, carruseles, carteles de una feria si surge | 200 € |
| Reserva | 300 € |

**Lo máximo que se puede pagar por un cliente.** Contribución por compra de `cfo.md`: en el escenario B con tarifa de 1,50 € son 1,36 €; el panel dice que un comprador interesado haría 1,0 compras en el primer mes. Supuesto de 1,5 compras por comprador en el primer año (estimación): 1,36 × 1,5 = **~2,04 €**. Es poco: con un coste por clic típico de unos pocos céntimos (sin comprobar) y una conversión baja, el anuncio de pago a compradores solo compensa si la conversión a compra es alta, y por eso se limita a la carrera piloto. En el escenario A (contribución negativa) **no hay un máximo positivo**: no se debería pagar por adquirir clientes hasta resolver el coste de Stripe. Un vendedor que publica vale más que un comprador, porque desbloquea todas las compras de ese anuncio.

**Tres números semanales y cuándo cambiar algo:**

| número | señal de cambiar |
| --- | --- |
| Anuncios activos con ficha completa en la carrera piloto | menos de 15: parar anuncios a compradores y volver a captar vendedores |
| Conversión de visita de anuncio a compra pagada | menos del 2 % tras 200 visitas (umbral mío, sin dato de referencia): revisar la ficha y el precio de la tarifa antes de gastar más |
| Cambios de titular completados a tiempo (sin disputa ni reembolso) | menos del 85 %: parar el crecimiento, porque la garantía del escenario B se modeló con reembolsos del 15 % |

### 6. Reglas que se cumplen

- Sin valoraciones, recuentos de seguidores ni testimonios inventados. Las valoraciones de compradores solo se muestran cuando existen y son de compras reales.
- Las colaboraciones de pago con creadores se declaran como tales.
- Los mensajes sobre garantía, precio y datos personales deben cumplir la normativa española de consumo, comercio electrónico y protección de datos. No es asesoramiento legal.

## Brand

**El nombre ya está decidido: KMBIO** (se aplicó en la web en esta misma iteración). Este documento no propone un nombre nuevo: comprueba qué hay que verificar antes de invertir en él, fija la voz y deja el brief visual. Los colores y la tipografía son los del logo del dorsal que aportasteis (rojo #E63B2E, negro #111111, blanco; Barlow Condensed ExtraBold).

### 1. El nombre

**Qué dice.** Se lee como «km» + «cambio»: kilómetros y cambio de titular. Es mi lectura; si la intención era otra, hay que decirlo, porque condiciona el mensaje. En voz alta funciona en castellano («ka-eme-bío»), pero la secuencia de consonantes inicial puede dudarse entre «kambio» y «ka-eme-bío». En el icono de la app aguanta bien: son cinco letras y se apoya en el dorsal con cuatro puntos.

**Riesgos.**
- Con el nombre en mayúsculas de logo y sin vocales iniciales, el oído puede no captarlo la primera vez: conviene siempre acompañarlo de «dorsales» en la primera aparición.
- «Cambio» es una palabra común: un dominio o un perfil puede estar ya ocupado por algo parecido.
- Cercanía con competidores: el nombre no se parece a Dorsal Pro, RockTheSport, Sportmaniacs ni Miles Swap (`competitors.md`). La palabra «dorsal» es descriptiva y la usa Dorsal Pro en su nombre: no se usa «dorsal» como parte del nombre propio de KMBIO para no mezclarlo con ellos. El dominio actual `dorsal.market` y los textos que digan «dorsal market» conviene retirarlos con el tiempo; en la web ya se sustituyó por KMBIO.
- Alternativas solo si las comprobaciones de abajo fallan: un nombre evocativo del cambio de titular («Relevo», «Traspaso») o uno inventado corto. No se desarrollan: sin resultados de las comprobaciones, no hay base para elegir.

**Comprobaciones que debe terminar una persona (no las he ejecutado).** No he buscado «KMBIO» en registros, servicios de dominios ni redes: eso enviaría el nombre del proyecto a terceros sin que lo hayáis pedido, y además solo un agente de la propiedad industrial confirma una marca. Se dejan listas para pasar:

| comprobación | dónde | qué mirar |
| --- | --- | --- |
| Marca en España | OEPM, buscador de marcas: https://www.oepm.es | «KMBIO» y variantes fonéticas («KAMBIO», «KMBIO» con espacio o guion) |
| Marca en la UE | EUIPO eSearch plus: https://euipo.europa.eu/eSearch/ y TMview: https://www.tmdn.org/tmview/ | misma búsqueda; confirmar también que no esté en otros países donde se amplíe |
| Clases de Niza | 35 (servicios de plataforma de comercio y de intermediación), 36 (servicios de pago y custodia de fondos, a revisar con la gestoría por si requiere autorización), 42 (software como servicio) y 9 (aplicación descargable, para la fase móvil) | que no haya una marca idéntica o muy parecida en esas clases |
| Dominio | registrador de confianza (kmbio.es y kmbio.com); si no están libres, kmbio.run o kmbio.app | disponible, y que no redirija a un negocio con nombre parecido |
| Perfiles | Instagram, TikTok, X, YouTube, Telegram | el nombre exacto, o `@kmbio.es` / `@kmbiorun` si está tomado, y que ninguno sea un negocio parecido |
| Confusión | las búsquedas anteriores más una búsqueda normal del nombre | que nada relacionado con carreras, pagos o plataformas lo use |

**Mientras tanto:** no imprimir material de pago (carteles, camisetas) ni pedir diseño final del logo hasta tener el resultado de OEPM/EUIPO. La web y el icono pueden seguir.

### 2. Promesa y lema

**Promesa (una línea):** *Tu dinero no sale hasta que el dorsal está a tu nombre.* Es lo que el comprador puede esperar cada vez, y lo que el panel pide con más fuerza («el dinero queda retenido»). Se complementa con la garantía de `offer.md` solo cuando Stripe confirme el escenario de costes.

**Lemas (tres opciones):**
1. *Tu dorsal a tu nombre antes de pagar al otro.* (explica el mecanismo; algo largo)
2. *Cambia de dorsal sin jugártela.* (corto, conversacional; juega con «cambio»)
3. *Del que no corre al que sí.* (reconoce a los dos lados del mercado)

Recomendado: **2** para compradores y **3** para vendedores. «Tu dinero está protegido» no se usa: en el panel, «"tu dinero está protegido" también me lo dijeron la vez que me timaron» (P004, simulado) indica que la fórmula genérica ya está gastada.

### 3. Voz: tres adjetivos

| adjetivo | hazlo | no lo hagas |
| --- | --- | --- |
| **Claro** | di qué pasa, en qué orden y quién cobra cuándo | usar «escrow», «custodia» o «gestión» sin explicarlo |
| **Directo** | cifras y plazos concretos: «7 días», «3 si la carrera es en menos de 15» | prometer «seguridad total» o «sin riesgo» |
| **De corredor a corredor** | tono cercano, tuteo, vocabulario de carreras (dorsal, bolsa del corredor, cajón de salida) | tono de banco o de abogado; coloquialismos forzados |

**Antes / después** con una línea de `pitch-v1.md`:
- Antes: «El dinero queda retenido: el vendedor no cobra hasta que el dorsal está a tu nombre con la organización.»
- Después: «Pagas, pero el vendedor no cobra hasta que la organización confirma que el dorsal está a tu nombre. Si no llega a tiempo, te devolvemos todo.» *(la segunda frase solo cuando la garantía esté confirmada)*

### 4. El aspecto, como brief

**Color (con contraste WCAG 2.x, calculado):**

| color | hex | función | uso de texto |
| --- | --- | --- | --- |
| Rojo KMBIO | #E63B2E | acento de marca, botones, el logo | texto negro sobre rojo: **4,52:1** (pasa AA justo); texto blanco sobre rojo: **4,18:1** (no pasa AA en texto normal; solo en texto grande de 24 px o 19 px en negrita); **texto rojo sobre blanco: 4,18:1 (no pasa para texto pequeño)** |
| Negro tinta | #111111 | texto principal y el contorno del dorsal | sobre blanco 18,88:1; sobre fondo claro #F4F4F2 17,15:1 |
| Blanco | #FFFFFF | fondo de tarjetas y del dorsal | — |
| Rojo oscuro de texto | #B3261E | enlaces y texto de acento sobre claro | sobre blanco 6,54:1; sobre #F4F4F2 5,94:1 (pasa AA) |
| Modo oscuro (solo por sistema) | fondo #161616, acento #FF6B5F | acento sobre fondo oscuro | #FF6B5F sobre #161616: 6,48:1 |

Consecuencia práctica: el botón principal con texto **negro** sobre rojo (como hace la web ahora); los textos de acento sobre claro en #B3261E; el rojo puro #E63B2E solo para superficies, iconos y texto grande.

**Tipografía.** Display: **Barlow Condensed ExtraBold** (SIL Open Font License; Google Fonts), solo para el logotipo y titulares cortos en mayúsculas. Texto: **Archivo** (también OFL, Google Fonts), que ya usa la web. Ambas son libres para uso comercial; no se añade ninguna tipografía de pago. La web ya incluye la licencia OFL de Barlow Condensed junto al archivo de fuente (`apps/web/assets/fonts/OFL-barlow-condensed.txt`).

**Logo, brief.** Debe decir: dorsal de carrera, cambio, confianza. Ya existe el dorsal rojo con cuatro puntos (los imperdibles) y el nombre en Barlow Condensed. Debe funcionar: en una tarjeta de 32 px (icono de la app, hoy un dorsal blanco con una «K» sobre cuadrado rojo), en blanco y negro (ficha de carrera impresa), en una imagen vertical 1080×1920 para stories (la web ya la genera) y en una pegatina. Evitar: el estilo de un banco o fintech; la flecha de intercambio, que ya usan muchas plataformas de pagos; cualquier parecido con el logo de un competidor.

**Los primeros cinco puntos de contacto.**
1. **La portada:** titular con la promesa; debajo, cómo funciona el pago retenido en tres pasos (el bloque «Tu dinero, parcial a parcial», con los pasos 5K, 10K y 21K y «Más detalles»).
2. **El anuncio de un dorsal:** la ficha de la carrera (permite cesión, fecha límite, tasa), el precio del dorsal y el precio oficial, y el botón de compartir.
3. **La confirmación de compra:** qué pasa ahora, en cuántos días, qué hacer si no llega.
4. **La primera publicación social:** la carrera piloto con un anuncio real y un titular del gancho 1 o 2 de `marketing.md`.
5. **La respuesta a la primera queja:** reconocer el problema en la primera frase, decir qué se hará y cuándo, sin plantilla; una persona del equipo firma con nombre. (Está en `ops.md`.)

*Esto no es asesoramiento legal sobre marcas. Nada está registrado hasta que lo registre quien lo vaya a poseer.*

## Operations

Cómo funciona el negocio el primer día, la primera semana y el primer mes. Parte de `idea.md`, `offer.md`, `numbers.json`, `competitors.md` y de la simulación de disputas (`disputas/resumen.md`). Las cosas que solo se pueden saber con un presupuesto o una consulta a una autoridad se marcan como **pregunta abierta**. No es asesoramiento legal, fiscal ni laboral.

### 1. El ciclo diario

El producto ya está construido (web y backend). Lo que hay que operar cada día:

| paso | quién lo ve |
| --- | --- |
| 1. Entran anuncios nuevos de vendedores; se comprueba que la carrera existe, que admite cesión y la fecha límite | el vendedor (formulario) |
| 2. Entran compras: el comprador reserva 30 min y paga; el dinero queda retenido | comprador |
| 3. Se vigila cada compra abierta: ¿el vendedor ha subido la prueba del cambio? A las 48 h sin avance, aviso al vendedor | vendedor |
| 4. El comprador comprueba con la organización y confirma (o abre disputa); si pasan 5 días tras la prueba, el pago se libera solo | comprador |
| 5. Pagos a vendedores (Stripe Connect) y reembolsos | vendedor/comprador |
| 6. Disputas: lectura del caso, decisión, dos notas | ambos |
| 7. Soporte por correo y por el formulario de contacto | todos |
| 8. Actualizar la ficha de las carreras que cambian de normas o de plazo | nadie lo ve (interno), pero determina si el anuncio es verdad |
| 9. Revisión de la cola de la mañana: compras con plazo a punto de vencer y carreras en menos de 15 días | interno |

El paso 8 no existe hoy y es el más importante: sin una ficha fiable por carrera, la promesa de `offer.md` no se sostiene.

### 2. Proveedores y costes

El stack ya está elegido por el equipo de desarrollo (FastAPI, PostgreSQL, Stripe Connect, AWS Cognito, S3). Aquí no se cambian proveedores, solo se contrastan costes.

| proveedor | para qué | precio público / qué falta |
| --- | --- | --- |
| **Stripe** (cobro y Connect) | cobro con tarjeta, retención, pagos a vendedores | [stripe.com/es/pricing](https://stripe.com/es/pricing) y [stripe.com/es/connect/pricing](https://stripe.com/es/connect/pricing), leídos el 2026-12-18: 1,5 % + 0,25 € por tarjeta del EEE; 2 € por cuenta activa y 0,25 % + 0,10 € por transferencia si la plataforma fija las tarifas. **Pregunta abierta, la más cara de la lista:** qué modelo de tarifas aplica a este flujo y cuánto cuesta un contracargo (no publicado en las páginas leídas) |
| **AWS** (base de datos, servidor, S3, Cognito) | alojamiento | calculadora pública de AWS; la cifra de `numbers.json` (120 €/mes) es una **estimación**: pedir la factura real a quien lo despliegue |
| **Correo transaccional** (la web usa Resend para el formulario de contacto) | avisos a compradores y vendedores | tarifa pública en la web del proveedor; estimación incluida en los 40 €/mes |
| **Monitorización de errores** (la web usa Sentry) | errores en producción | ídem |
| **Gestoría** | alta, IVA, declaraciones | **pregunta abierta**: pedir 2–3 presupuestos; 80 €/mes es una estimación |

Ninguna de estas cifras cambia hoy `numbers.json`; cuando lleguen las respuestas de Stripe, la gestoría y la factura de AWS, se actualiza y se vuelve a correr `cfo.md`.

### 3. Personas

El equipo es pequeño: los fundadores y el equipo de desarrollo. Nadie contratado.

| rol | quién | dedicación estimada |
| --- | --- | --- |
| Admin de disputas y soporte | un fundador | 1 h al día de media con 5 compras al día (9 min por disputa, con la tasa supuesta del 3 % son ~1 disputa cada 6 días; el resto del tiempo es soporte y seguimiento) |
| Mantenimiento de la ficha por carrera | un fundador | 3–5 h a la semana al principio; baja con más carreras repetidas |
| Captación de vendedores | un fundador | 5 h a la semana en las semanas de preparación (ver `launch.md`) |
| Desarrollo | el equipo actual | lo que marca `offer.md` (ficha por carrera, tope de precio, devolución de tarifa, plazo corto, datos limitados) |

Rota del primer mes: una persona responde soporte de lunes a viernes antes de las 12:00 y por la tarde; fines de semana (cuando las carreras ocurren) otra persona revisa la cola dos veces. **No hay horario de guardia**: se dice en la web («respondemos en un día laborable») para no prometer lo que no se puede cumplir. Sueldos: no se imputan en `numbers.json` (los fundadores no cobran); si alguien cobra, se añade a los costes fijos. Los costes de empleo (Seguridad Social) dependen del contrato y se llevan a la gestoría.

### 4. Rutinas (SOP)

**SOP 1. Publicar un anuncio (revisión)**
1. Comprobar que la carrera existe en la ficha. Si no, crear la ficha con: fecha de la carrera, si la organización permite el cambio de titular (enlace al reglamento o al PDF), fecha límite del cambio, tasa de la organización y precio oficial de la inscripción.
2. Si no se encuentra la norma, el anuncio queda pendiente y se avisa al vendedor; no se publica con «no consta».
3. Comprobar que el precio no supera el oficial. Si lo supera, no se publica y se explica por qué.
4. Publicar.

**SOP 2. Seguimiento de una compra**
1. Día 0: el vendedor ve el aviso con el plazo (7 días, 3 si la carrera es en menos de 15).
2. 48 h sin prueba: correo al vendedor con enlace a las instrucciones de esa organización.
3. Último día sin prueba: reembolso automático al comprador y nota al vendedor.
4. Con prueba: aviso al comprador para que compruebe con la organización; recordatorios a los días 2 y 4.
5. Día 5 sin respuesta: pago liberado automáticamente. **Registrar y guardar los avisos enviados** (D08).

**SOP 3. Resolver una disputa** (con los criterios que hoy faltan en los términos)
1. Leer el caso y mirar la prueba. Anotar qué se ha podido verificar y qué no.
2. Decidir con esta tabla (derivada de las 8 simulaciones; son criterios propuestos, no reglas legales):

| situación | decisión |
| --- | --- |
| La prueba no acredita el cambio de titular (inscripción propia, captura ilegible) o la organización lo rechaza | reembolso al comprador |
| El dorsal está a nombre del comprador y la carrera ya se corrió con él | liberar al vendedor (aunque hubiera tardado) |
| El dorsal está a nombre del comprador y falla algo secundario (p. ej. un extra anunciado) | liberar al vendedor y, cuando exista el reparto, devolver al comprador la parte del extra |
| La carrera se cancela y la organización no devuelve | caso especial: ver SOP 5 |
| Error en los datos del comprador | pedir corrección a las dos partes dentro de plazo antes de decidir; si no hay solución, el caso queda sin reparto posible hoy |
| Sospecha de reventa doble | reembolso al comprador y marcar la cuenta del vendedor para revisar |
| Queja posterior a la liberación automática | responder con la información de los avisos enviados; no hay reapertura |

3. Redactar las dos notas, con la decisión, el motivo y el siguiente paso para cada uno. **Esta decisión no se puede deshacer**: si falta información, pedirla primero por el chat (esto añade tiempo de espera; ver abajo).
4. Anotar el caso en el registro de disputas (fecha, carrera, tipo, decisión, minutos).

Tiempo estimado: **9 minutos de media, entre 5 y 12**, sin contar esperas. Objetivo de respuesta: **48 h**.

**SOP 4. Responder una queja**
1. Primer correo en el mismo día laborable: reconoce el problema en la primera frase, dice qué se hará y cuándo.
2. Firma una persona del equipo con nombre.
3. Se anota en el registro; si se repite el mismo motivo tres veces, se cambia el producto o el texto.

**SOP 5. Carrera cancelada o aplazada** (hueco D05)
1. Pedir a las partes el comunicado oficial de la organización.
2. Si la organización devuelve la inscripción al titular actual (el comprador), se reembolsa al comprador y se informa al vendedor.
3. Si solo ofrece traslado a otra edición, se pregunta a las dos partes si aceptan que el comprador use el traslado; si no hay acuerdo, reembolso al comprador (decisión provisional hasta que exista el reparto).

**SOP 6. Alta de un vendedor**
1. El vendedor publica sin cuenta de cobro (propuesta del consejo; hoy hay que configurarla antes).
2. En la primera venta se le pide completar Stripe Connect; la compra queda reservada mientras tanto.

### 5. Herramientas

La pila más pequeña que lo hace funcionar, la mayor parte ya existe.

| necesidad | herramienta | por qué |
| --- | --- | --- |
| Pagos | Stripe (precios arriba) | ya integrado |
| Correo y avisos | el correo transaccional ya presente; un buzón de soporte con un nombre fijo | gratis o muy barato |
| Registro de disputas y de fichas de carrera | una hoja de cálculo compartida (o la propia base de datos con una vista de admin si ya existe) | no hace falta más a 5 compras al día |
| Contabilidad | la de la gestoría | para no duplicar |
| Medición | el panel de la propia web y las métricas de `launch.md` | sin añadir herramientas nuevas |

### 6. Licencias, permisos y seguros (España; confirmar con una persona profesional y la autoridad)

| qué | por qué | dónde confirmar |
| --- | --- | --- |
| Alta fiscal (autónomo o sociedad) y alta en el censo | cobrar la tarifa de KMBIO | [Agencia Tributaria](https://sede.agenciatributaria.gob.es) |
| IVA sobre la tarifa de protección | la tarifa es ingreso de KMBIO; las cifras de este pack son sin impuestos | gestoría y Agencia Tributaria |
| Protección de datos (RGPD y LOPDGDD): base legal, aviso de privacidad, registro de actividades, plazos de conservación, DNI y datos del corredor pasados al vendedor | el producto trata DNI y datos personales de terceros | [AEPD](https://www.aepd.es) |
| Información legal de la web (LSSI-CE) y términos | aviso legal, identidad del titular, cookies | revisión legal (600 € estimados) |
| Consumidores: información previa, devoluciones, garantías; los servicios de ocio con fecha fija suelen tener excepción al desistimiento (**confirmar**) | los compradores son consumidores | revisión legal; Ministerio de Consumo |
| **Mover dinero:** KMBIO no custodia fondos propios, lo hace Stripe como entidad de pago; confirmar con la gestoría y con Stripe que el modelo (cobro en la plataforma y transferencia posterior) no convierte a KMBIO en entidad de pago | el consejo y el CFO lo marcaron como condición | Stripe, gestoría o abogado, [Banco de España](https://www.bde.es) |
| Marca | ver `brand.md` | [OEPM](https://www.oepm.es), [EUIPO](https://euipo.europa.eu) |
| Seguro de responsabilidad civil o ciberriesgo | **pregunta abierta**: hay un caso de fuga de datos posible | pedir presupuesto a un corredor de seguros |
| Términos: los «criterios de resolución» tienen un hueco vacío en los términos legales hoy | **bloquea el lanzamiento** | cubrir con la tabla de la SOP 3 revisada por la persona que haga la revisión legal |

### 7. Registro de riesgos

| # | qué puede fallar | probabilidad | gravedad | plan |
| --- | --- | --- | --- | --- |
| 1 | **Stripe cobra más de lo previsto** (el modelo A de `cfo.md`) y la tarifa de 0,50 € pierde dinero en cada compra | alta | alta | Confirmar el modelo antes de abrir; si es A, repartir la tarifa con el vendedor o subirla; no prometer la garantía |
| 2 | El vendedor no hace el cambio a tiempo | media | media | Aviso a las 48 h, reembolso automático; medir la tasa de reembolsos (el límite modelado es 15 %) |
| 3 | La organización rechaza el cambio o cierra el plazo (D02; el 10K Valencia cerró la cesión el 10-12-2026 para una carrera de 2027, según su PDF) | media | alta | La ficha de la carrera lleva la fecha límite y el anuncio no se publica fuera de plazo |
| 4 | Reventa doble (D07) | baja–media | alta | Reembolso al comprador, marca en la cuenta del vendedor, mensaje a la organización si procede |
| 5 | Fuga de datos personales (DNI de compradores en manos del vendedor) | baja | muy alta | Limitar lo que ve el vendedor; borrar datos tras plazo; aviso de privacidad; seguro |
| 6 | Cola de disputas que desborda (un caso son 9 min; una disputa por cada 6 compras anula el margen) | baja al principio | media | Criterios publicados, plantillas, reparto parcial después del lanzamiento |
| 7 | Una organización reacciona mal o avisa de acciones legales contra quien corre con dorsal ajeno (el Maratón de Valencia las anuncia en su reglamento, según la prensa citada en `competitors.md`) | baja | alta | Insistir en que el cambio se hace por la vía oficial, nunca sin traspaso; ficha por carrera |
| 8 | Muy pocos anuncios: solo 6 de 40 vendedores simulados publicarían | alta | alta | Empezar con una carrera piloto y captar a mano; no gastar en anuncios a compradores sin 15 anuncios |
| 9 | Un competidor añade custodia de pago (Dorsal Pro hoy no la tiene; RockTheSport y Miles Swap sí en su entorno) | media | alta | Acuerdo con una organización o plataforma de inscripción (condición de monopolio del consejo) |
| 10 | Una queja pública o una mala valoración en un foro pequeño | media | media | SOP 4, responder el mismo día con nombre, sin plantilla |

### 8. Preguntas abiertas que cambian los números

1. ¿Qué modelo de tarifas aplica Stripe a este flujo y cuánto cuesta un contracargo? (cambia el precio)
2. Factura real de AWS y precio de la gestoría.
3. ¿La web ya guarda un registro de disputas y de avisos enviados, o hay que construirlo?
4. ¿Qué datos ve hoy el vendedor del comprador?
5. ¿Hay ya conversación con alguna organización de carrera o plataforma de inscripción?

## Launch plan

Hoy es el viernes 18 de diciembre de 2026. Fecha objetivo de apertura: **lunes 1 de marzo de 2027** (L), 10 semanas y media. Es la fecha realista más temprana si hay que construir cinco cambios de producto, confirmar a Stripe, revisar los términos y reunir anuncios reales de una carrera piloto; se mueve si no se cumple la puerta de §1. Los dueños son roles porque no sé quién es quién en el equipo; asignadlos con nombre.

### 1. Primero, la prueba barata con precio real

El panel simulado dice que el 34 % de los compradores compraría, pero solo el 15 % de los vendedores publicaría. La prueba real tiene que mirar los dos lados, y el lado escaso es el vendedor.

**Prueba (14 días, del lunes 4 al domingo 17 de enero de 2027):** una página con la oferta de `pitch.md`, el precio de 1,50 € visible y dos botones: «Quiero comprar un dorsal de [carrera piloto]» (lista de espera con correo) y «Tengo un dorsal que no voy a usar» (alta de vendedor con la carrera y el precio). No se cobra nada ni se promete lo que aún no existe: la página dice «abrimos el 1 de marzo» y que KMBIO es nueva.

**Elegir la carrera piloto antes del lunes 4 de enero:** una carrera que se agote o tenga lista de espera, cuya organización permita el cambio de titular **por escrito**, con fecha de carrera al menos 4 semanas después del 1 de marzo y plazo de cambio todavía abierto en esa fecha. No inventamos la carrera aquí: la elegís vosotros y se comprueba en su reglamento.

**Línea de éxito, escrita antes de correr la prueba:**
- **15 o más vendedores reales** apuntados con un dorsal de esa carrera (la oferta es el cuello de botella),
- **50 o más compradores** en la lista de espera de esa carrera (un buen número para una carrera: el panel dice 1,0 compras en el primer mes por comprador interesado, y habrá que convertir a algunos),
- **y al menos 5 de esos compradores** responden a un correo de seguimiento («¿lo comprarías por 1,50 €?») con un sí.

Estos umbrales son míos, sin un dato de referencia: si no los queréis, cambiadlos antes de empezar, no después.

**Qué hacer con el resultado (puerta de decisión, lunes 18 de enero):**
- Se cumplen los tres: seguir con el calendario.
- Vendedores sí, compradores no (o al revés): el problema es de oferta o de precio; volver a `offer.md` y `pricing.md` y repetir la prueba otras dos semanas.
- Ninguno: **parar y no gastar los 1.500 € de lanzamiento**. El consejo ya puso la condición de evidencia de mercado; si los compradores reales se quedan muy por debajo del panel, se confía en los compradores reales.

### 2. La cuenta atrás (de hoy al lanzamiento)

Bloques semanales. Los dueños son roles: **F** = fundador (decisiones, comunidad, soporte), **D** = desarrollo, **G** = gestoría/asesoría, **L** = revisión legal.

| semana | bloque | tarea | dueño | fecha límite |
| --- | --- | --- | --- | --- |
| 21 dic | Dinero | Preguntar a Stripe por el modelo de tarifas de este flujo y el coste de un contracargo | F | 23 dic |
| 21 dic | Dinero | Pedir a desarrollo la factura real de AWS y los costes de correo y monitorización | F | 23 dic |
| 21 dic | Legal | Pedir 2–3 presupuestos de gestoría y revisión legal | F | 23 dic |
| 28 dic | Marca | Pasar las comprobaciones de `brand.md` (OEPM, EUIPO, dominio, perfiles) | F | 8 ene |
| 28 dic | Build | Construir la página de la prueba (lista de espera + alta de vendedor) | D | 3 ene |
| 28 dic | Decisión | Elegir la carrera piloto | F | 3 ene |
| **4–17 ene** | **Prueba** | **Correr la prueba de §1; captar vendedores uno a uno en foros y grupos** | **F** | **17 ene** |
| 4 ene | Legal | Encargar la revisión de términos, privacidad y escrow; rellenar los criterios de resolución con la tabla de `ops.md` | L | 22 ene |
| 18 ene | **Puerta** | **Decisión de seguir o parar** | F | 18 ene |
| 18 ene | Build | Ficha por carrera (cesión, fecha límite, tasa, precio oficial) y tope de precio | D | 5 feb |
| 25 ene | Build | Devolución de la tarifa en reembolsos (solo si Stripe confirma el modelo) y plazo de 3 días cerca de la carrera | D | 12 feb |
| 25 ene | Dinero | Alta de actividad / sociedad y cuenta bancaria; actualizar `numbers.json` con los costes reales | F + G | 12 feb |
| 1 feb | Build | Que el vendedor solo vea los datos que pide la organización; publicar antes de Stripe | D | 19 feb |
| 8 feb | Marca | Resultado de marca/dominio; si falla, decidir antes de imprimir nada | F | 12 feb |
| **15 feb (L−14)** | **Marketing** | **Empieza el calendario de `marketing.md`** | F | — |
| 15 feb | Legal | Términos y privacidad publicados | L + F | 19 feb |
| **22–28 feb** | **Apertura suave** | **10–20 corredores conocidos hacen una compra real de principio a fin, incluida una disputa simulada, y se arregla lo que falle** | F + D | 28 feb |
| **1 mar (L)** | **Lanzamiento** | **Abrimos con la carrera piloto** | todos | 1 mar |

**Ruta crítica** (si se retrasa, se retrasa el lanzamiento): respuesta de Stripe → modelo de tarifa decidido → devolución de tarifa y precio → términos revisados → apertura suave. La captación de vendedores corre en paralelo y es lo que más tarda en rendir. Lo que **no** puede faltar el 1 de marzo: la ficha por carrera, el tope de precio y los criterios de resolución escritos; con eso incompleto, el pitch de `pitch.md` no es cierto.

Las fiestas (24 dic–6 ene) se descuentan: nadie responderá a Stripe ni a la gestoría esos días; por eso las preguntas salen la semana del 21.

### 3. El día del lanzamiento (lunes 1 de marzo de 2027)

| hora | quién | qué |
| --- | --- | --- |
| 8:30 | D | Comprobación de salida: pagos de prueba en producción con una tarjeta de test deshabilitada, correos de aviso, ficha de la carrera, enlaces de compartir |
| 9:00 | F | Publicar en foros y grupos (mensaje del L−7, actualizado): ya está abierto, con enlaces a los anuncios reales |
| 9:30 | F | Publicar en Instagram y TikTok (hook 1 de `marketing.md`) y abrir la historia «ya estamos aquí» |
| 10:00–18:00 | F | Responder cada comentario y pregunta, en el mismo hilo, con nombre |
| 12:00 | D | Primera revisión de errores en producción y de pagos |
| 17:00 | F + D | Segunda revisión: compras iniciadas, completadas, dudas; si algo se rompe, apagar la compra de la carrera afectada y avisar |
| 20:00 | F | Registro de la jornada: anuncios, visitas, compras, incidencias |

**Si algo se rompe** (`ops.md`, riesgos): fallo de pago → pausar compras y avisar por la web; ficha incorrecta → retirar el anuncio y explicarlo; queja pública → SOP 4, el mismo día; ninguna compra → no se baja el precio el primer día: se mira primero el embudo.

### 4. Los primeros 30 días

**Qué medir** (del CFO y de marketing):

| número | de dónde | cuándo cambiar algo |
| --- | --- | --- |
| Compras por día frente al equilibrio: 6 al día en el escenario B con 1,50 € (23 al día con 0,50 €); en A no hay equilibrio | `cfo.md` | el equilibrio importa más que el plan; al principio se esperan 0,3–1 al día |
| Anuncios activos con ficha completa en la carrera piloto | `marketing.md` | menos de 15: parar anuncios a compradores |
| Conversión visita → compra pagada | `marketing.md` | menos del 2 % tras 200 visitas |
| Cambios de titular completados a tiempo sin disputa ni reembolso | `ops.md` | menos del 85 % |
| Tasa de disputa y de reembolso | `ops.md` | más de 1 disputa por cada 6 compras: el admin se come el margen |
| Tiempo de pago a dorsal a nombre del comprador | el consejo pidió medirlo | más de 5 días de media: algo falla en el flujo |

**Revisiones:**
- **Día 7 (8 mar):** ¿se completó alguna compra de principio a fin? ¿qué dijeron los compradores del cambio? ¿alguna queja repetida? Decisión: arreglar o seguir.
- **Día 14 (15 mar):** ¿se cumple la conversión y la tasa de cambios completados? ¿las cuentas del CFO se acercan al escenario B o A (¿qué dice Stripe de verdad en las primeras liquidaciones?)? ¿hay valoraciones reales para mostrar?
- **Día 30 (31 mar):** ¿se llega a una compra al día en una carrera? ¿cuántos vendedores publican sin que se lo pidamos? Decidir: ampliar a una segunda carrera, cambiar el precio (±0,50 € según los dos precios probados) o parar.

*La puerta de enero decide si se llega a este punto. No es asesoramiento legal ni financiero.*

_The panel is simulated buyers and the numbers are projections from your inputs. Confirm demand with real customers and costs with real quotes before you spend. Not financial, legal or tax advice._

## Apéndice: vendedores, disputas y escenarios de coste

*Añadido a mano después de compilar; si se vuelve a ejecutar `compile.py` hay que repetirlo. Fuentes: `founder/vendedores/`, `founder/disputas/`, `founder/cfo/`, `founder/panel-oferta/`.*

- **Panel de vendedores (40, simulado):** 6 publicarían (15 %), 34 no. Se quedan fuera por hábito (15: grupo del club y Bizum), comodidad (10: verificar identidad e IBAN en Stripe, hacer el cambio y subir pruebas), confianza (8) y plazo (1). Rango aceptable de una tarifa de venta: 0,51–4,00 € (mínima resistencia 1,04 €, indiferencia 1,99 €). Resultados completos en `founder/vendedores/panel/results.md`.
- **Disputas (8 casos resueltos por 8 admins simulados):** 4 reembolsos al comprador y 4 liberaciones al vendedor; ~9 minutos de admin de media; las dos opciones binarias bastaron en 4 de 8. Huecos más repetidos: criterios de resolución sin publicar (8/8), sin reembolso parcial, sin plazo máximo para el admin, prueba sin verificar, sin penalización para el vendedor. Resumen en `founder/disputas/resumen.md`.
- **Escenarios de coste:** A (KMBIO paga todo el procesamiento de Stripe, `numbers.json`) y B (lo paga el vendedor, `cfo/numbers-B-stripe-controla.json`). Barridos de tarifa en `founder/cfo/A-*.md` y `founder/cfo/B-*.md`; garantía con devolución de tarifa y reembolsos del 15 % en `founder/cfo/B-garantia-15-1.50.md`.
- **Re-test de la oferta (20 compradores):** 8 compran (40 %); no es la misma gente que las 20 primeras del panel de 100, así que no se compara con rigor con el 34 %. Resultado en `founder/panel-oferta/results.md`.
- **Curva de precio de compradores:** `founder/pricing-curve.md` (rango aceptable 0,22–2,99 €).

## Lo que no está hecho

- Ninguna prueba con compradores o vendedores reales: todos los paneles son simulados.
- Respuesta de Stripe sobre el modelo de tarifas y el contracargo; factura real de AWS; presupuesto de la gestoría.
- Comprobaciones de marca, dominio y perfiles de KMBIO (no se buscó el nombre en servicios externos); ver `founder/brand.md`.
- Los cambios de producto que la oferta supone (ficha por carrera, tope de precio, devolución de tarifa, plazo corto, datos limitados al vendedor) y los criterios de resolución de los términos.
