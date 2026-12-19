import type { Distance } from '@dorsal/schemas';

/**
 * Un color por tipo de prueba, para reconocerla de un vistazo en tarjetas, chips, la ficha,
 * el calendario y la imagen de compartir. `fg` es el texto que se lee sobre `bg` (≥ 4,5:1).
 * El color nunca va solo: siempre acompaña a la etiqueta de la distancia.
 */
export const DISTANCE_TONE: Record<Distance, { bg: string; fg: string }> = {
  '5k': { bg: '#FFD23F', fg: '#111111' },
  '10k': { bg: '#2EC4B6', fg: '#111111' },
  '21k': { bg: '#4DA3FF', fg: '#111111' },
  '42k': { bg: '#A78BFA', fg: '#111111' },
  ultra: { bg: '#111111', fg: '#FFFFFF' },
  trail: { bg: '#2F7D32', fg: '#FFFFFF' },
  caminata: { bg: '#D9B38C', fg: '#111111' },
  triatlon: { bg: '#FF8A3D', fg: '#111111' },
  ironman: { bg: '#1D3F9E', fg: '#FFFFFF' },
  ciclismo: { bg: '#E879F9', fg: '#111111' },
  other: { bg: '#CFCFCB', fg: '#111111' },
};

export function distanceTone(distance: Distance | undefined) {
  return DISTANCE_TONE[distance ?? 'other'];
}

/** Estilo en línea con el fondo y el texto de una distancia. */
export function distanceStyle(distance: Distance | undefined) {
  const { bg, fg } = distanceTone(distance);
  return { backgroundColor: bg, color: fg };
}
