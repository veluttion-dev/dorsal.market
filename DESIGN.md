# Diseño de dorsal.market

La web habla el idioma de una carrera: el **dorsal** de papel, los **cronos** y el **testigo**.
Cada pieza tiene un trabajo; no se usan como adorno.

| Pieza | Para qué | Dónde vive |
|---|---|---|
| Tarjeta-dorsal | Identifica un dorsal | `components/dorsal/bib.tsx`, `dorsal-card.tsx` |
| Cifras de marcador | Cuentan plazos y días que faltan | `font-led` + `text-led` sobre `bg-ink` o `bg-led-bg` |
| Parciales (SALIDA, KM 1…META) | Cuentan el recorrido del dinero | `features/home/components/escrow-guide.client.tsx` |

## Color

Marca KMBIO: rojo `#E63B2E`, negro `#111111` y blanco. Los nombres de los tokens están en
`packages/ui-tokens`; los valores que cambian con el tema, en `apps/web/app/globals.css`.
Claro por defecto; el oscuro solo entra si el navegador lo pide (`prefers-color-scheme: dark`),
sin interruptor.

- `coral` (#e63b2e, el rojo de marca) es **fondo**. Encima va `text-on-coral` (oscuro): el blanco no llega a 4,5:1.
- `text-accent` es el rojo **como texto**; cambia con el tema para que se lea.
- `paper`, `ink`, `led` y `led-bg` no cambian con el tema: el dorsal es de papel en los dos.

## Tipografía

- **Archivo** para todo. Los titulares usan la clase `display` (ancho condensado, peso 900, mayúsculas).
- **Barlow Condensed ExtraBold** (`font-brand`) solo para el logotipo.
- **Space Mono** para los datos (fechas, ayudas).
- **Doto** (`font-led`) solo para cifras de marcador y siglas de parcial.

## Forma

Radios cortos (4–16 px). Las líneas discontinuas son perforaciones: separan el resguardo o marcan un
aviso. Sin degradados, cristal, fotos de banco ni rejillas tipo «bento».

## Movimiento

- Sin librerías de animación: CSS basta para todo lo que hay.
- Siempre con `motion-reduce` o `prefers-reduced-motion`.
- Lo que se mueve solo más de 5 s tiene botón de pausa.
- Nada de animación en pantallas de pago ni formularios.
- Iconos de «¿Qué incluye?» (`included-icons.tsx`): se mueven unos segundos y paran.
- De la tarjeta a la ficha, el dorsal viaja con View Transitions (`bib-transition.client.tsx`,
  `experimental.viewTransition` en `next.config.ts`). Donde no hay soporte, se navega sin más.

## Textos

Español, de tú, frases cortas. No se promete nada que el back no haga; los plazos (30 min, 7 días,
5 días) salen del código del back. Los datos inventados llevan «ejemplo ilustrativo».

El listado del back no trae número de dorsal, talla ni cajón: en la tarjeta manda la **distancia**.

## Pantallas

- **Seguimiento** (`tracking-course.client.tsx`): los cinco parciales siempre; el actual lleva la
  cuenta atrás y lo que toca hacer. La cuenta atrás adorna la frase con la fecha, no la sustituye.
- **Publicar**: cinco pasos en un solo formulario (los ocultos siguen montados) con la tarjeta al
  lado.
- **Legales**: borrador con huecos entre corchetes; sin revisión profesional no se publican.
- Sugerencias: pestaña lateral en pantallas medianas o más; en móvil, botón flotante abajo a la derecha.

## Idiomas

- Español (por defecto), inglés, catalán, euskera y gallego. La elección se guarda en la cookie `locale`; las direcciones no cambian.
- Ningún texto de interfaz va escrito en el código: va en `apps/web/messages/*.json`. Un test comprueba que los cinco tienen las mismas claves y los mismos huecos.
- Los mensajes de `@dorsal/schemas` se traducen al pintarlos (`lib/validation-message.ts`).
- Las fechas pasan por `i18n/format-date.ts`: Chrome no trae los meses en euskera ni en gallego.
- Los títulos muy grandes deben aguantar la palabra más larga de los cinco idiomas.
- Lo que llega del back (avisos, descripciones de los dorsales) se muestra como llega.

## Compra en móvil

En la ficha, el precio y el botón van en una barra pegada abajo hasta que llegas a su sitio.
