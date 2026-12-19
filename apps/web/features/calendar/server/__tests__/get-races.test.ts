import { SPAIN_PROVINCES } from '@/features/dorsals/lib/spain-locations';
import { describe, expect, it } from 'vitest';
import { canonicalProvince, defaultCalendarYear, getCalendarYears, getRaces } from '../get-races';

describe('calendar data', () => {
  it('has races for every published year, ordered by date', () => {
    for (const year of getCalendarYears()) {
      const races = getRaces(year);
      expect(races?.length).toBeGreaterThan(0);
      const dates = (races ?? []).map((race) => race.date);
      expect(dates).toEqual([...dates].sort());
      for (const date of dates) expect(date.startsWith(`${year}-`)).toBe(true);
    }
  });

  it('uses a province of the catalog and a unique id for every race', () => {
    const names = new Set(SPAIN_PROVINCES.map((province) => province.name));
    for (const year of getCalendarYears()) {
      const races = getRaces(year) ?? [];
      expect(races.filter((race) => !names.has(race.province)).map((race) => race.id)).toEqual([]);
      expect(new Set(races.map((race) => race.id)).size).toBe(races.length);
    }
  });

  it('gives each race a source over https', () => {
    for (const year of getCalendarYears()) {
      for (const race of getRaces(year) ?? []) expect(race.url).toMatch(/^https:\/\//);
    }
  });

  it('returns null for a year without calendar', () => {
    expect(getRaces(1999)).toBeNull();
  });
});

describe('canonicalProvince', () => {
  it('maps co-official names to the catalog', () => {
    expect(canonicalProvince('Araba/Álava')).toBe('Álava');
    expect(canonicalProvince('Castellón/Castelló')).toBe('Castellón');
    expect(canonicalProvince('guipuzcoa')).toBe('Gipuzkoa');
    expect(canonicalProvince('Madrid')).toBe('Madrid');
    expect(canonicalProvince('Narnia')).toBeNull();
  });
});

describe('defaultCalendarYear', () => {
  it('opens the next year with data when the current one has none', () => {
    const years = getCalendarYears();
    const first = years[0] as number;
    expect(defaultCalendarYear(new Date(`${first - 1}-12-19T12:00:00Z`))).toBe(first);
    expect(defaultCalendarYear(new Date(`${first}-03-01T12:00:00Z`))).toBe(first);
  });
});
