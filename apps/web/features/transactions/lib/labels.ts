import { formatDate } from '@/i18n/format-date';
import { DEFAULT_LOCALE } from '@/i18n/locales';

// El back envía UTC sin zona; sin la `Z` el navegador lo leería como hora local.
export function parseBackendDate(value: string) {
  return new Date(/(?:Z|[+-]\d{2}:\d{2})$/i.test(value) ? value : `${value}Z`);
}

export function formatEventDate(value: string, locale: string = DEFAULT_LOCALE) {
  return formatDate(parseBackendDate(value), locale, {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}
