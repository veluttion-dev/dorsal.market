import { intlLocale, toLocale } from './locales';

// Chrome no trae los meses en euskera ni en gallego: sin esto el servidor y el navegador
// pintan fechas distintas.
const OWN_MONTHS = {
  eu: [
    'urt.',
    'ots.',
    'mar.',
    'api.',
    'mai.',
    'eka.',
    'uzt.',
    'abu.',
    'ira.',
    'urr.',
    'aza.',
    'abe.',
  ],
  gl: [
    'xan.',
    'feb.',
    'mar.',
    'abr.',
    'maio',
    'xuño',
    'xul.',
    'ago.',
    'set.',
    'out.',
    'nov.',
    'dec.',
  ],
};

export function formatDate(date: Date, locale: string, options: Intl.DateTimeFormatOptions) {
  const value = toLocale(locale);
  if (value !== 'eu' && value !== 'gl') {
    return new Intl.DateTimeFormat(intlLocale(value), options).format(date);
  }
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('es-ES', { ...options, month: 'numeric' })
      .formatToParts(date)
      .map((part) => [part.type, part.value]),
  );
  const month = OWN_MONTHS[value][Number(parts.month) - 1];
  // Junto a la hora, `es-ES` quita el cero del día.
  const paddedDay = options.day === '2-digit' ? parts.day?.padStart(2, '0') : parts.day;
  const day = [paddedDay, month, parts.year];
  if (value === 'eu') day.reverse();
  const time = parts.hour ? `, ${parts.hour}:${parts.minute}` : '';
  return `${day.filter(Boolean).join(' ')}${time}`;
}

/** Fecha de carrera (`YYYY-MM-DD`), sin desplazarla por la zona horaria. */
export function formatRaceDate(isoDate: string | null, locale: string) {
  if (!isoDate) return '—';
  return formatDate(new Date(`${isoDate}T00:00:00Z`), locale, {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
}
