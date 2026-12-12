import { describe, expect, it } from 'vitest';
import {
  SPAIN_PROVINCES,
  formatSpainLocation,
  getProvinceCities,
  parseSpainLocation,
} from '../spain-locations';

describe('SPAIN_PROVINCES', () => {
  it('lists the 50 provinces plus Ceuta and Melilla', () => {
    expect(SPAIN_PROVINCES).toHaveLength(52);
    const names = SPAIN_PROVINCES.map((province) => province.name);
    expect(names).toEqual(expect.arrayContaining(['Ceuta', 'Melilla', 'Madrid', 'A Coruña']));
    expect(new Set(names).size).toBe(52);
  });

  it('sorts provinces alphabetically in Spanish (accents included)', () => {
    const names = SPAIN_PROVINCES.map((province) => province.name);

    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b, 'es')));
    expect(names.indexOf('Álava')).toBeLessThan(names.indexOf('Albacete'));
  });

  it('gives each province at least one city, sorted and without duplicates', () => {
    for (const province of SPAIN_PROVINCES) {
      expect(province.cities.length).toBeGreaterThan(0);
      expect([...province.cities]).toEqual(
        [...province.cities].sort((a, b) => a.localeCompare(b, 'es')),
      );
      expect(new Set(province.cities).size).toBe(province.cities.length);
    }
  });

  it('never uses the location separator inside a city or province name', () => {
    for (const province of SPAIN_PROVINCES) {
      expect(province.name).not.toContain(', ');
      for (const city of province.cities) expect(city).not.toContain(', ');
    }
  });
});

describe('getProvinceCities', () => {
  it('returns the cities of a province', () => {
    expect(getProvinceCities('Madrid')).toEqual(
      expect.arrayContaining(['Madrid', 'Móstoles', 'Alcalá de Henares']),
    );
    expect(getProvinceCities('Ceuta')).toEqual(['Ceuta']);
  });

  it('returns an empty list for an unknown or empty province', () => {
    expect(getProvinceCities('Atlantis')).toEqual([]);
    expect(getProvinceCities('')).toEqual([]);
  });
});

describe('formatSpainLocation / parseSpainLocation', () => {
  it('formats "Ciudad, Provincia"', () => {
    expect(formatSpainLocation('Irun', 'Gipuzkoa')).toBe('Irun, Gipuzkoa');
  });

  it.each([
    ['Madrid', 'Madrid'],
    ['Donostia-San Sebastián', 'Gipuzkoa'],
    ['Santiago de Compostela', 'A Coruña'],
    ['Vitoria-Gasteiz', 'Álava'],
    ['Melilla', 'Melilla'],
  ])('round-trips %s (%s)', (city, province) => {
    expect(parseSpainLocation(formatSpainLocation(city, province))).toEqual({ city, province });
  });

  it('round-trips every city of the catalog', () => {
    for (const province of SPAIN_PROVINCES) {
      for (const city of province.cities) {
        expect(parseSpainLocation(formatSpainLocation(city, province.name))).toEqual({
          city,
          province: province.name,
        });
      }
    }
  });

  it.each([
    ['null', null],
    ['undefined', undefined],
    ['empty', ''],
    ['free text from a legacy draft', 'Madrid'],
    ['city of another province', 'Móstoles, Valencia'],
    ['unknown province', 'Madrid, Atlantis'],
    ['separator at the start', ', Madrid'],
    ['separator without space', 'Madrid,Madrid'],
  ])('returns null for %s', (_label, value) => {
    expect(parseSpainLocation(value)).toBeNull();
  });
});
