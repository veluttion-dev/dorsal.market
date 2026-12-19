import type { Race } from '@dorsal/schemas';
import { describe, expect, it } from 'vitest';
import { NO_FILTERS, filterRaces, groupByMonth, hasFilters, normalize } from '../filter-races';

const race = (over: Partial<Race> & Pick<Race, 'id' | 'date'>): Race => ({
  name: 'Carrera',
  city: 'Ciudad',
  province: 'Madrid',
  distances: ['10k'],
  url: 'https://example.org',
  ...over,
});

const races: Race[] = [
  race({
    id: 'a',
    name: 'Maratón de Valencia',
    date: '2027-12-05',
    city: 'Valencia',
    province: 'Valencia',
    distances: ['42k', '10k'],
  }),
  race({
    id: 'b',
    name: 'Zegama-Aizkorri',
    date: '2027-05-30',
    city: 'Zegama',
    province: 'Gipuzkoa',
    distances: ['trail'],
  }),
  race({
    id: 'c',
    name: 'Media Maratón de Sevilla',
    date: '2027-02-21',
    city: 'Sevilla',
    province: 'Sevilla',
    distances: ['21k'],
  }),
];

describe('normalize', () => {
  it('drops accents and case', () => {
    expect(normalize('  Maratón ÑANDÚ ')).toBe('maraton nandu');
  });
});

describe('filterRaces', () => {
  it('returns everything without filters', () => {
    expect(filterRaces(races, NO_FILTERS)).toHaveLength(3);
  });

  it('searches name, city and province without accents', () => {
    expect(filterRaces(races, { ...NO_FILTERS, q: 'maraton' }).map((r) => r.id)).toEqual([
      'a',
      'c',
    ]);
    expect(filterRaces(races, { ...NO_FILTERS, q: 'gipuzkoa' }).map((r) => r.id)).toEqual(['b']);
  });

  it('requires every word of the search', () => {
    expect(filterRaces(races, { ...NO_FILTERS, q: 'maraton sevilla' }).map((r) => r.id)).toEqual([
      'c',
    ]);
  });

  it('keeps races that offer any selected distance', () => {
    const result = filterRaces(races, { ...NO_FILTERS, distances: ['10k', 'trail'] });
    expect(result.map((r) => r.id)).toEqual(['a', 'b']);
  });

  it('filters by month and province', () => {
    expect(filterRaces(races, { ...NO_FILTERS, month: 5 }).map((r) => r.id)).toEqual(['b']);
    expect(filterRaces(races, { ...NO_FILTERS, province: 'Sevilla' }).map((r) => r.id)).toEqual([
      'c',
    ]);
  });

  it('combines filters', () => {
    expect(
      filterRaces(races, { q: 'maraton', distances: ['21k'], month: 2, province: 'Sevilla' }).map(
        (r) => r.id,
      ),
    ).toEqual(['c']);
    expect(
      filterRaces(races, { q: 'maraton', distances: ['trail'], month: 0, province: '' }),
    ).toEqual([]);
  });
});

describe('groupByMonth', () => {
  it('orders the months and keeps the order inside each one', () => {
    const groups = groupByMonth([races[0] as Race, races[1] as Race, races[2] as Race]);
    expect(groups.map((g) => g.month)).toEqual([2, 5, 12]);
  });
});

describe('hasFilters', () => {
  it('is false for empty or blank filters', () => {
    expect(hasFilters(NO_FILTERS)).toBe(false);
    expect(hasFilters({ ...NO_FILTERS, q: '   ' })).toBe(false);
    expect(hasFilters({ ...NO_FILTERS, month: 3 })).toBe(true);
  });
});
