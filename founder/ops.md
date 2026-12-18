# Operaciones de KMBIO

Cómo funciona el negocio el primer día, la primera semana y el primer mes. Parte de `idea.md`, `offer.md`, `numbers.json`, `competitors.md` y de la simulación de disputas (`disputas/resumen.md`). Las cosas que solo se pueden saber con un presupuesto o una consulta a una autoridad se marcan como **pregunta abierta**. No es asesoramiento legal, fiscal ni laboral.

## 1. El ciclo diario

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

## 2. Proveedores y costes

El stack ya está elegido por el equipo de desarrollo (FastAPI, PostgreSQL, Stripe Connect, AWS Cognito, S3). Aquí no se cambian proveedores, solo se contrastan costes.

| proveedor | para qué | precio público / qué falta |
| --- | --- | --- |
| **Stripe** (cobro y Connect) | cobro con tarjeta, retención, pagos a vendedores | [stripe.com/es/pricing](https://stripe.com/es/pricing) y [stripe.com/es/connect/pricing](https://stripe.com/es/connect/pricing), leídos el 2026-12-18: 1,5 % + 0,25 € por tarjeta del EEE; 2 € por cuenta activa y 0,25 % + 0,10 € por transferencia si la plataforma fija las tarifas. **Pregunta abierta, la más cara de la lista:** qué modelo de tarifas aplica a este flujo y cuánto cuesta un contracargo (no publicado en las páginas leídas) |
| **AWS** (base de datos, servidor, S3, Cognito) | alojamiento | calculadora pública de AWS; la cifra de `numbers.json` (120 €/mes) es una **estimación**: pedir la factura real a quien lo despliegue |
| **Correo transaccional** (la web usa Resend para el formulario de contacto) | avisos a compradores y vendedores | tarifa pública en la web del proveedor; estimación incluida en los 40 €/mes |
| **Monitorización de errores** (la web usa Sentry) | errores en producción | ídem |
| **Gestoría** | alta, IVA, declaraciones | **pregunta abierta**: pedir 2–3 presupuestos; 80 €/mes es una estimación |

Ninguna de estas cifras cambia hoy `numbers.json`; cuando lleguen las respuestas de Stripe, la gestoría y la factura de AWS, se actualiza y se vuelve a correr `cfo.md`.

## 3. Personas

El equipo es pequeño: los fundadores y el equipo de desarrollo. Nadie contratado.

| rol | quién | dedicación estimada |
| --- | --- | --- |
| Admin de disputas y soporte | un fundador | 1 h al día de media con 5 compras al día (9 min por disputa, con la tasa supuesta del 3 % son ~1 disputa cada 6 días; el resto del tiempo es soporte y seguimiento) |
| Mantenimiento de la ficha por carrera | un fundador | 3–5 h a la semana al principio; baja con más carreras repetidas |
| Captación de vendedores | un fundador | 5 h a la semana en las semanas de preparación (ver `launch.md`) |
| Desarrollo | el equipo actual | lo que marca `offer.md` (ficha por carrera, tope de precio, devolución de tarifa, plazo corto, datos limitados) |

Rota del primer mes: una persona responde soporte de lunes a viernes antes de las 12:00 y por la tarde; fines de semana (cuando las carreras ocurren) otra persona revisa la cola dos veces. **No hay horario de guardia**: se dice en la web («respondemos en un día laborable») para no prometer lo que no se puede cumplir. Sueldos: no se imputan en `numbers.json` (los fundadores no cobran); si alguien cobra, se añade a los costes fijos. Los costes de empleo (Seguridad Social) dependen del contrato y se llevan a la gestoría.

## 4. Rutinas (SOP)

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

## 5. Herramientas

La pila más pequeña que lo hace funcionar, la mayor parte ya existe.

| necesidad | herramienta | por qué |
| --- | --- | --- |
| Pagos | Stripe (precios arriba) | ya integrado |
| Correo y avisos | el correo transaccional ya presente; un buzón de soporte con un nombre fijo | gratis o muy barato |
| Registro de disputas y de fichas de carrera | una hoja de cálculo compartida (o la propia base de datos con una vista de admin si ya existe) | no hace falta más a 5 compras al día |
| Contabilidad | la de la gestoría | para no duplicar |
| Medición | el panel de la propia web y las métricas de `launch.md` | sin añadir herramientas nuevas |

## 6. Licencias, permisos y seguros (España; confirmar con una persona profesional y la autoridad)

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

## 7. Registro de riesgos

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

## 8. Preguntas abiertas que cambian los números

1. ¿Qué modelo de tarifas aplica Stripe a este flujo y cuánto cuesta un contracargo? (cambia el precio)
2. Factura real de AWS y precio de la gestoría.
3. ¿La web ya guarda un registro de disputas y de avisos enviados, o hay que construirlo?
4. ¿Qué datos ve hoy el vendedor del comprador?
5. ¿Hay ya conversación con alguna organización de carrera o plataforma de inscripción?
