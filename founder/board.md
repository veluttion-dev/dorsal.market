# Consejo: KMBIO

## Votación

**2 FUND IF · 1 PASS** · nota media **4,0 / 10**

| Marco | Nota | Voto |
| --- | --- | --- |
| Ofertas | 4 | FUND IF |
| Monopolio | 3 | PASS |
| Producto | 5 | FUND IF |

Memos completos: `board/offers.md`, `board/monopoly.md`, `board/product.md`.

## Riesgos que señalan dos o más miembros (primero)

1. **El paso clave lo controla un tercero: la organización de la carrera.** Los tres lo ponen en primer o segundo lugar. Si la carrera no permite el cambio de titular, lo cobra o lo cierra antes de tiempo, la promesa falla; y hoy la comprobación se le deja al comprador. Monopolio añade que la organización (o su plataforma de inscripción) puede copiar el servicio dentro de su propio checkout.
2. **0,25 € de margen por operación no financian la garantía que se vende.** Ofertas y Monopolio: recuperar 5.000 € a 0,25 € exige unas 20.000 operaciones, antes de soporte, disputas y devoluciones. Además no está confirmado que Stripe cueste 0,25 € fijos en este flujo (si tiene parte porcentual, cada dorsal caro pierde dinero).
3. **Alternativas gratuitas y mercado sin medir.** Ofertas y Monopolio: los corredores ya se pasan dorsales gratis (grupos de club, foros, procesos oficiales de cambio de titular). No se sabe cuántos dorsales se revenden al año en España ni cuántos necesitan a un intermediario.
4. **Demasiada fricción antes del primer valor.** Ofertas y Producto: onboarding de Stripe Connect para un vendedor de una sola vez, perfil completo con DNI del comprador, hasta 12 días hasta cerrar, datos sensibles (incluidos médicos) que llegan a un desconocido.

Solo un miembro: el catálogo vacío al buscar tu carrera como primera impresión y abarcar toda España, cinco idiomas y todos los deportes desde el día uno (Producto); la web dice «sin comisión» mientras el plan cobra 0,50 € (Producto).

## Condiciones (lista para el resto del pack)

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

## Desacuerdos que se mantienen

- Monopolio vota PASS porque, sin un acuerdo con organizaciones, el negocio es «invitado en la plataforma de otro» y copiable; Ofertas y Producto creen que el escrow sí resuelve un problema real de confianza que los canales informales no resuelven, y lo financiarían con condiciones.
- Ofertas cree que el producto ya hecho permite gastar el presupuesto en la oferta; Producto cree que antes hay que recortar alcance (un nicho) y fricción.

## La versión más fuerte que ve el consejo

No es exactamente la que se presentó. La versión fuerte de KMBIO es **el canal seguro de cambio de titular para las carreras que se agotan**, empezando por un nicho concreto (por ejemplo, maratones y medias urbanas con lista de espera): cada anuncio dice antes de pagar si esa carrera permite el cambio, hasta cuándo y cuánto cobra la organización; el comprador paga una tarifa de protección (no 0,50 € simbólicos) que financia una garantía clara de dinero de vuelta; el vendedor publica sin papeleo y configura el cobro solo cuando vende; y el objetivo a medio plazo es que una o varias organizaciones o plataformas de inscripción lo adopten como su canal oficial, convirtiendo al actor que hoy es el mayor riesgo en el foso defensivo.
