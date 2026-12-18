# Marca de KMBIO

**El nombre ya está decidido: KMBIO** (se aplicó en la web en esta misma iteración). Este documento no propone un nombre nuevo: comprueba qué hay que verificar antes de invertir en él, fija la voz y deja el brief visual. Los colores y la tipografía son los del logo del dorsal que aportasteis (rojo #E63B2E, negro #111111, blanco; Barlow Condensed ExtraBold).

## 1. El nombre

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

## 2. Promesa y lema

**Promesa (una línea):** *Tu dinero no sale hasta que el dorsal está a tu nombre.* Es lo que el comprador puede esperar cada vez, y lo que el panel pide con más fuerza («el dinero queda retenido»). Se complementa con la garantía de `offer.md` solo cuando Stripe confirme el escenario de costes.

**Lemas (tres opciones):**
1. *Tu dorsal a tu nombre antes de pagar al otro.* (explica el mecanismo; algo largo)
2. *Cambia de dorsal sin jugártela.* (corto, conversacional; juega con «cambio»)
3. *Del que no corre al que sí.* (reconoce a los dos lados del mercado)

Recomendado: **2** para compradores y **3** para vendedores. «Tu dinero está protegido» no se usa: en el panel, «"tu dinero está protegido" también me lo dijeron la vez que me timaron» (P004, simulado) indica que la fórmula genérica ya está gastada.

## 3. Voz: tres adjetivos

| adjetivo | hazlo | no lo hagas |
| --- | --- | --- |
| **Claro** | di qué pasa, en qué orden y quién cobra cuándo | usar «escrow», «custodia» o «gestión» sin explicarlo |
| **Directo** | cifras y plazos concretos: «7 días», «3 si la carrera es en menos de 15» | prometer «seguridad total» o «sin riesgo» |
| **De corredor a corredor** | tono cercano, tuteo, vocabulario de carreras (dorsal, bolsa del corredor, cajón de salida) | tono de banco o de abogado; coloquialismos forzados |

**Antes / después** con una línea de `pitch-v1.md`:
- Antes: «El dinero queda retenido: el vendedor no cobra hasta que el dorsal está a tu nombre con la organización.»
- Después: «Pagas, pero el vendedor no cobra hasta que la organización confirma que el dorsal está a tu nombre. Si no llega a tiempo, te devolvemos todo.» *(la segunda frase solo cuando la garantía esté confirmada)*

## 4. El aspecto, como brief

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
