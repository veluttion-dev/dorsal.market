# Nota del CFO

Las cifras están en euros (la herramienta imprime «$»). Las que no son precios públicos de Stripe ni decisiones tuyas son **estimaciones** marcadas en `numbers.json` y `cfo-sources.md`.

- **El margen.** Con 0,50 € de tarifa y KMBIO pagando todo el procesamiento de Stripe (escenario base A), cada compra **pierde 2,78 €** y no hay punto de equilibrio. Si el procesamiento lo soporta el vendedor (escenario B, `cfo/numbers-B-stripe-controla.json`), cada compra deja **0,36 €** y hacen falta 23 compras al día para cubrir los 240 €/mes de costes fijos estimados.
- **La línea a vigilar.** Quién paga a Stripe. En A, el cobro con tarjeta de un dorsal de 45 € cuesta 0,93 € (1,5 % + 0,25 € sobre 45,50 €), la transferencia al vendedor 0,21 € y la cuenta Connect activa 2 € al mes (supuesto: una venta por vendedor activo y mes). Prueba: a 3,00 € de tarifa A sigue perdiendo 0,28 € por compra; a 3,50 € gana 0,22 €; a 4,00 €, 0,72 €. En B, 1,50 € deja 1,36 € por compra y el equilibrio baja a 6 compras al día (`cfo/A-*.md` y `cfo/B-*.md`).
- **Caja.** Con el plan de rampa estimado (de 0,3 a 5 compras/día en 12 meses) y 0,50 €: pérdida operativa de 5.390 € en el año 1 (A) o 2.555 € (B), y **hace falta caja de 8.140 € (A) o 5.305 € (B)** incluyendo 2.750 € de arranque. El presupuesto de partida es menor de 5.000 €: solo cuadra con B y una tarifa de al menos 1,00 € (caja de 4.853 €), o con A recortando el arranque y los costes fijos.
- **Tres formas de mejorar el margen.** (1) Pasar el procesamiento al vendedor o confirmar con Stripe el modelo en que lo paga: de -2,78 € a +0,36 € por compra. (2) Subir la tarifa del comprador de 0,50 € a 1,50–2,00 € dentro del rango que el panel acepta: +1,00 a +1,50 € por compra. (3) Reducir disputas con criterios publicados y tercera resolución parcial (resumen de disputas): el coste estimado de 0,14 € por compra depende de una tasa del 3 %, que es un supuesto sin medir.
- **Condiciones del consejo sobre dinero** (`board.md`): precio por valor, no por coste → **no cumplida** (0,50 € no cubre el coste en A); coste real de Stripe Connect → **parcialmente cumplida** (tarifas públicas leídas, modelo y contracargo por confirmar con Stripe); tasa de disputas de equilibrio → una disputa de 9 minutos cuesta unos 3 € de admin (20 €/h, estimación): con 0,50 € de tarifa, una disputa por cada 6 compras o más anula toda la tarifa; con la tasa supuesta del 3 % (una por 33 compras) el coste es 0,09 € por compra. La tasa real hay que medirla desde el lanzamiento.
- **Lo que solo tú sabes y falta:** factura real de infraestructura AWS, coste de la asesoría, y la respuesta de Stripe sobre el modelo de tarifas. No es asesoramiento financiero, fiscal ni legal: que una gestoría revise la estructura, los impuestos (el IVA no está incluido en estas cifras) y las obligaciones de una plataforma que retiene fondos antes de mover dinero.

---

# Unit economics: KMBIO - marketplace de dorsales con escrow (escenario base: KMBIO paga todo el coste de Stripe)

Every number below comes from the input file. Nothing is looked up or guessed.

## One compra (una transaccion con dorsal de 45 EUR de media)

| line | per compra (una transaccion con dorsal de 45 EUR de media) |
| --- | ---: |
| Price | $0.50 |
| Stripe: cobro con tarjeta EEE, 1,5 % + 0,25 EUR sobre dorsal + comision (45,50 EUR) [supuesto: dorsal medio 45 EUR] | -$0.93 |
| Stripe Connect: transferencia al vendedor, 0,25 % + 0,10 EUR sobre 45 EUR | -$0.21 |
| Stripe Connect: cuenta activa del vendedor, 2 EUR al mes [supuesto: 1 venta por vendedor activo y mes] | -$2.00 |
| Disputas y reembolsos: 3 % de compras x 9 min de admin a 20 EUR/h (0,09) + 5 % reembolsos x comision Stripe no devuelta (0,05) [estimacion] | -$0.14 |
| **Contribution** (what each compra (una transaccion con dorsal de 45 EUR de media) leaves to pay the fixed costs) | **-$2.78** (-556%) |

## The margin that matters

Fixed costs: $240 a month (Infraestructura AWS (base de datos, servidor, S3, Cognito) [estimacion, pendiente de la factura real del equipo] $120, Dominio, correo transaccional, monitorizacion de errores [estimacion] $40, Gestoria / asesoria [estimacion] $80).

- **Break-even: never (each unit loses money) compra (una transaccion con dorsal de 45 EUR de media)s a day.** Below that you lose money every month.
- **Profit margin at your plan** (5 a day): **-876%** of every sale, after every cost.
- Capacity: 200 a day.

## Year 1, month by month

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

## What if

| scenario | margin at plan | break-even a day | year 1 profit |
| --- | ---: | ---: | ---: |
| Base plan | -876% | never | -$5,390 |
| Price -10% | -984% | never | -$5,435 |
| Volume -20% | -956% | never | -$4,888 |
| Unit costs +15% | -974% | never | -$5,835 |

## Red flags

- Each unit loses money before rent and salaries: the price is below the variable cost.
- Break-even needs inf compra (una transaccion con dorsal de 45 EUR de media)s a day but capacity is 200.
- Year 1 loses money on operations (-$5,390).
- The startup spend is not earned back within year 1.
