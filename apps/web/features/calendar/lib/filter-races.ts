import type { Distance, Race } from '@dorsal/schemas';

export interface RaceFilters {
  q: string;
  distances: Distance[];
  /** 1-12; 0 = todos los meses. */
  month: number;
  province: string;
}

export const NO_FILTERS: RaceFilters = { q: '', distances: [], month: 0, province: '' };

/** Sin tildes ni mayúsculas, para que «Maraton» encuentre «Maratón». */
export function normalize(value: string): string {
  return value
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .trim();
}

export function monthOf(date: string): number {
  return Number(date.slice(5, 7));
}

export function filterRaces(races: readonly Race[], filters: RaceFilters): Race[] {
  const terms = normalize(filters.q).split(/\s+/).filter(Boolean);
  return races.filter((race) => {
    if (filters.month && monthOf(race.date) !== filters.month) return false;
    if (filters.province && race.province !== filters.province) return false;
    if (
      filters.distances.length > 0 &&
      !race.distances.some((distance) => filters.distances.includes(distance))
    ) {
      return false;
    }
    if (terms.length === 0) return true;
    const haystack = normalize(`${race.name} ${race.city} ${race.province}`);
    return terms.every((term) => haystack.includes(term));
  });
}

/** Agrupa por mes (1-12) conservando el orden de entrada. */
export function groupByMonth(races: readonly Race[]): { month: number; races: Race[] }[] {
  const groups = new Map<number, Race[]>();
  for (const race of races) {
    const month = monthOf(race.date);
    groups.set(month, [...(groups.get(month) ?? []), race]);
  }
  return [...groups.entries()]
    .sort(([a], [b]) => a - b)
    .map(([month, list]) => ({ month, races: list }));
}

export function hasFilters(filters: RaceFilters): boolean {
  return Boolean(filters.q.trim() || filters.distances.length || filters.month || filters.province);
}
