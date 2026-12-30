import { getCountries } from 'libphonenumber-js';

/**
 * Carreras de fuera de España: el campo `location` se guarda como `"Ciudad, País"`, con el país
 * en castellano (igual que las provincias), para no cambiar el contrato del back.
 */
const spanishNames = new Intl.DisplayNames(['es'], { type: 'region' });

export const SPAIN = 'ES';

export function countryName(code: string): string {
  return spanishNames.of(code) ?? code;
}

const CODE_BY_NAME = new Map<string, string>(
  getCountries().map((code) => [countryName(code), code]),
);

/** Países ordenados por su nombre en el idioma de la interfaz. */
export function countryOptions(locale: string): { code: string; name: string }[] {
  const names = new Intl.DisplayNames([locale], { type: 'region' });
  return getCountries()
    .map((code) => ({ code: code as string, name: names.of(code) ?? code }))
    .sort((a, b) => a.name.localeCompare(b.name, locale));
}

export function formatWorldLocation(city: string, countryCode: string): string {
  // La coma separa ciudad y país: no puede ir dentro del nombre de la ciudad.
  const clean = city.replaceAll(',', ' ').trimStart();
  return clean.trim() ? `${clean}, ${countryName(countryCode)}` : '';
}

/** `null` si no acaba en el nombre de un país distinto de España. */
export function parseWorldLocation(
  location: string | null | undefined,
): { city: string; countryCode: string } | null {
  const separator = location?.lastIndexOf(', ') ?? -1;
  if (!location || separator <= 0) return null;
  const countryCode = CODE_BY_NAME.get(location.slice(separator + 2).trim());
  const city = location.slice(0, separator);
  return countryCode && countryCode !== SPAIN && city.trim() ? { city, countryCode } : null;
}
