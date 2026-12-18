# Unit economics: KMBIO escenario B con garantia de devolucion de la tarifa, reembolsos al 15 %

Every number below comes from the input file. Nothing is looked up or guessed.

## One compra (una transaccion con dorsal de 45 EUR de media)

| line | per compra (una transaccion con dorsal de 45 EUR de media) |
| --- | ---: |
| Price | $1.50 |
| Disputas 3 % x 3 EUR de admin (0,09) + reembolsos 15 % x 0,93 EUR de comision Stripe no devuelta (0,14) [estimacion] | -$0.23 |
| **Contribution** (what each compra (una transaccion con dorsal de 45 EUR de media) leaves to pay the fixed costs) | **$1.27** (85%) |

## The margin that matters

Fixed costs: $240 a month (Infraestructura AWS (base de datos, servidor, S3, Cognito) [estimacion, pendiente de la factura real del equipo] $120, Dominio, correo transaccional, monitorizacion de errores [estimacion] $40, Gestoria / asesoria [estimacion] $80).

- **Break-even: 7 compra (una transaccion con dorsal de 45 EUR de media)s a day.** Below that you lose money every month.
- **Profit margin at your plan** (5 a day): **-22%** of every sale, after every cost.
- Capacity: 200 a day.

## Year 1, month by month

| month | compra (una transaccion con dorsal de 45 EUR de media)s a day | revenue | profit | cumulative (after $2,750 startup) |
| ---: | ---: | ---: | ---: | ---: |
| 1 | 0 | $14 | -$229 | -$2,979 |
| 2 | 0 | $22 | -$221 | -$3,200 |
| 3 | 1 | $36 | -$210 | -$3,409 |
| 4 | 1 | $54 | -$194 | -$3,603 |
| 5 | 2 | $72 | -$179 | -$3,782 |
| 6 | 2 | $99 | -$156 | -$3,939 |
| 7 | 3 | $135 | -$126 | -$4,064 |
| 8 | 4 | $158 | -$107 | -$4,171 |
| 9 | 4 | $158 | -$107 | -$4,278 |
| 10 | 4 | $180 | -$88 | -$4,365 |
| 11 | 4 | $202 | -$69 | -$4,434 |
| 12 | 5 | $225 | -$50 | -$4,483 |

- **Year 1 operating profit: -$1,733** on $1,354 of revenue.
- After the $2,750 startup spend: -$4,483.
- Startup money earned back: not within year 1.
- Cash you need before it pays for itself: **$4,483**.

## What if

| scenario | margin at plan | break-even a day | year 1 profit |
| --- | ---: | ---: | ---: |
| Base plan | -22% | 7 | -$1,733 |
| Price -10% | -36% | 8 | -$1,869 |
| Volume -20% | -49% | 7 | -$1,963 |
| Unit costs +15% | -24% | 7 | -$1,764 |

## Red flags

- Year 1 loses money on operations (-$1,733).
- The startup spend is not earned back within year 1.
