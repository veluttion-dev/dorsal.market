# Lanzamiento de KMBIO

Hoy es el viernes 18 de diciembre de 2026. Fecha objetivo de apertura: **lunes 1 de marzo de 2027** (L), 10 semanas y media. Es la fecha realista más temprana si hay que construir cinco cambios de producto, confirmar a Stripe, revisar los términos y reunir anuncios reales de una carrera piloto; se mueve si no se cumple la puerta de §1. Los dueños son roles porque no sé quién es quién en el equipo; asignadlos con nombre.

## 1. Primero, la prueba barata con precio real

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

## 2. La cuenta atrás (de hoy al lanzamiento)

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

## 3. El día del lanzamiento (lunes 1 de marzo de 2027)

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

## 4. Los primeros 30 días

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
