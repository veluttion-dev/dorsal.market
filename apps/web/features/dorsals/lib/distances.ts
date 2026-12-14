import type { Distance } from '@dorsal/schemas';

// Las distancias numéricas se escriben igual en todos los idiomas.
const NUMERIC: Partial<Record<Distance, string>> = {
  '5k': '5K',
  '10k': '10K',
  '21k': '21K',
  '42k': '42K',
};

/** `t` es `useTranslations('distance')`. */
export function distanceLabel(d: Distance, t: (key: string) => string): string {
  return NUMERIC[d] ?? t(d);
}
