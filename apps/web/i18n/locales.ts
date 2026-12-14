export const LOCALES = ['es', 'en', 'ca', 'eu', 'gl'] as const;
export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = 'es';
export const LOCALE_COOKIE = 'locale';

// Cada idioma se ofrece con su propio nombre.
export const LOCALE_NAMES: Record<Locale, string> = {
  es: 'Español',
  en: 'English',
  ca: 'Català',
  eu: 'Euskara',
  gl: 'Galego',
};

const INTL_LOCALES: Record<Locale, string> = {
  es: 'es-ES',
  en: 'en-GB',
  ca: 'ca-ES',
  eu: 'eu-ES',
  gl: 'gl-ES',
};

export function toLocale(value: string | null | undefined): Locale {
  return LOCALES.find((locale) => locale === value) ?? DEFAULT_LOCALE;
}

/** Etiqueta BCP 47 para `Intl` (fechas). */
export function intlLocale(value: string): string {
  return INTL_LOCALES[toLocale(value)];
}
