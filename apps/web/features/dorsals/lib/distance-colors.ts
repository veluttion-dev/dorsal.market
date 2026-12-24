import type { Distance } from '@dorsal/schemas';

/** Paleta de la marca (kmbio-brand/tokens): rojo dorsal, acentos de estado y neutros. */
const BRAND = {
  red100: '#FEBBB0',
  red300: '#F89081',
  red500: '#E63B2E',
  red700: '#A7281E',
  red900: '#55100A',
  success: '#009B73',
  premium: '#A058E7',
  warning: '#A97A00',
  info: '#0092B0',
  neutral100: '#EDE6E5',
  neutral400: '#B3ACAB',
  ink: '#111111',
  white: '#FFFFFF',
} as const;

/**
 * Un color por tipo de prueba, para reconocerla de un vistazo en tarjetas, chips, la ficha,
 * el calendario y la imagen de compartir. Sale de la paleta de la marca: las carreras a pie de
 * 5K a 42K recorren el rojo dorsal de claro a oscuro (más distancia, más intenso) y el resto
 * usa los acentos y neutros. `fg` es el texto que se lee sobre `bg` (≥ 4,5:1; negro sobre los
 * acentos, como pide la guía). El color nunca va solo: siempre acompaña a la etiqueta.
 */
export const DISTANCE_TONE: Record<Distance, { bg: string; fg: string }> = {
  '5k': { bg: BRAND.red100, fg: BRAND.ink },
  '10k': { bg: BRAND.red300, fg: BRAND.ink },
  '21k': { bg: BRAND.red500, fg: BRAND.ink },
  '42k': { bg: BRAND.red700, fg: BRAND.white },
  ultra: { bg: BRAND.red900, fg: BRAND.white },
  trail: { bg: BRAND.success, fg: BRAND.ink },
  caminata: { bg: BRAND.neutral400, fg: BRAND.ink },
  triatlon: { bg: BRAND.info, fg: BRAND.ink },
  ironman: { bg: BRAND.premium, fg: BRAND.ink },
  ciclismo: { bg: BRAND.warning, fg: BRAND.ink },
  other: { bg: BRAND.neutral100, fg: BRAND.ink },
};

export function distanceTone(distance: Distance | undefined) {
  return DISTANCE_TONE[distance ?? 'other'];
}

/** Estilo en línea con el fondo y el texto de una distancia. */
export function distanceStyle(distance: Distance | undefined) {
  const { bg, fg } = distanceTone(distance);
  return { backgroundColor: bg, color: fg };
}
