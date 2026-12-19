/** Importe escrito por la persona ("12,5" o "12.50") → número, o NaN si no es un importe. */
export function parseAmount(raw: string): number {
  const normalized = raw.trim().replace(/\s/g, '').replace(',', '.');
  if (!/^\d+(\.\d{1,2})?$/.test(normalized)) return Number.NaN;
  return Number(normalized);
}
