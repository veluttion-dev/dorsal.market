# Fuentes de los números del CFO

| Dato | Valor | Fuente | Tipo |
| --- | --- | --- | --- |
| Comisión KMBIO | 0,50 € por compra, la paga el comprador | Fundadores (conversación, 2026-12-18) | Decisión del usuario |
| Presupuesto de lanzamiento | < 5.000 €, bootstrapped | Fundadores | Decisión del usuario |
| Cobro con tarjeta estándar del EEE | 1,5 % + 0,25 € | [stripe.com/es/pricing](https://stripe.com/es/pricing) (leído 2026-12-18) | Precio público |
| Cobro con tarjeta del Reino Unido | 2,5 % + 0,25 € | [stripe.com/es/pricing](https://stripe.com/es/pricing) | Precio público |
| Bizum vía Stripe | 1,5 % + 0,25 € | [stripe.com/es/pricing](https://stripe.com/es/pricing) | Precio público |
| Connect, la plataforma fija las tarifas: cuota por cuenta activa | 2 € por cuenta activa al mes (activa = recibe al menos una transferencia ese mes) | [stripe.com/es/connect/pricing](https://stripe.com/es/connect/pricing) | Precio público |
| Connect, la plataforma fija las tarifas: por transferencia al vendedor | 0,25 % del volumen + 0,10 € por transferencia | [stripe.com/es/connect/pricing](https://stripe.com/es/connect/pricing) | Precio público |
| Connect, Stripe fija las tarifas | 0 € para la plataforma; la cuenta conectada paga la tarifa estándar | [stripe.com/es/connect/pricing](https://stripe.com/es/connect/pricing) | Precio público. **Ojo**: el escrow de KMBIO (cobro en la plataforma y transferencia separada al vendedor) hace que la plataforma pague el procesamiento; hay que confirmar con Stripe qué modelo aplica a este flujo |
| Reembolsos | Sin coste por emitirlo, pero **no se devuelve** la comisión de procesamiento original | [stripe.com/es/pricing](https://stripe.com/es/pricing) (FAQ) | Precio público |
| Coste de un contracargo | No publicado en las páginas leídas | — | Dato abierto: pedirlo a Stripe |
| Tasa de cambio de titular de la carrera | 2-10 € según carrera, la paga el nuevo titular o se descuenta del reembolso; no es coste de KMBIO | `competitors.md` | Público |

Los costes fijos mensuales (infraestructura, dominio, asesoría) y el ritmo de ventas se documentan en `numbers.json` con su origen.

## Estimaciones del CFO (no son hechos; confirmar)

| Dato | Valor | Razonamiento |
| --- | --- | --- |
| Precio medio del dorsal | 45 € | Estimación: los casos simulados van de 25 a 180 €; una media y 10K urbana rondan 25–45 €, un maratón 60–95 €. Pendiente de datos reales del catálogo |
| Ventas por vendedor activo y mes | 1 | Estimación conservadora: casi todos venderán una sola vez. Con 2 ventas, el coste de cuenta activa baja a 1 € por compra |
| Tasa de disputas | 3 % de compras, 9 min de admin a 20 €/h | Estimación a partir de la simulación de 8 casos (~9 min de media); la tasa real se desconoce |
| Tasa de reembolsos | 5 % | Estimación |
| Infraestructura AWS | 120 €/mes | Estimación; pedir la factura real al equipo de desarrollo |
| Dominio, correo, monitorización | 40 €/mes | Estimación |
| Gestoría | 80 €/mes | Estimación |
| Revisión legal | 600 € | Estimación |
| Marca (OEPM, una clase) | 250 € | Estimación; comprobar tasas vigentes en la OEPM |
| Alta de actividad o sociedad | 400 € | Estimación |
| Lanzamiento | 1.500 € | Estimación dentro del presupuesto de < 5.000 € |
| Rampa de compras/día | 0,3 → 5 en 12 meses | Estimación contrastada con los paneles: 34 % de compradores simulados comprarían (100) pero solo 15 % de vendedores simulados publicarían (40); la oferta limita la rampa |
| Escenario A (base) frente a B | A: KMBIO paga el procesamiento. B: Stripe fija las tarifas y el vendedor lo soporta | Sin confirmar: depende del tipo de cuenta Connect y de cómo se hace el cargo. Preguntar a Stripe |
