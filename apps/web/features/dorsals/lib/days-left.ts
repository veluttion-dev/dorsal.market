/** Días naturales hasta la carrera según la fecha de España, o null si no hay fecha o ya pasó. */
export function daysUntilRace(raceDate: string | null, now = new Date()): number | null {
  if (!raceDate) return null;
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Madrid' }).format(now);
  const days = Math.round((Date.parse(raceDate) - Date.parse(today)) / 86_400_000);
  return days >= 0 ? days : null;
}
