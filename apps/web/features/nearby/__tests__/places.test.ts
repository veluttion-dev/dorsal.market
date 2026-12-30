import { describe, expect, it } from 'vitest';
import { distanceKm, groupByPlace } from '../places';

const spain = { 'Salamanca, Salamanca': [40.965, -5.664] };
const world = { 'GB:londres': [51.509, -0.126] };

describe('groupByPlace', () => {
  it('counts listings per race and places Spanish and foreign cities', () => {
    const { places, unplaced } = groupByPlace(
      [
        { race_name: 'Media de Salamanca', location: 'Salamanca, Salamanca' },
        { race_name: 'Media de Salamanca', location: 'Salamanca, Salamanca' },
        { race_name: 'Antigua sin provincia', location: 'salamanca' },
        { race_name: 'London Marathon', location: 'Londres, Reino Unido' },
        { race_name: 'Carrera sin mapa', location: 'Aldea Perdida, Francia' },
      ],
      spain,
      world,
    );

    expect(places.map((p) => [p.location, p.races])).toEqual([
      ['Salamanca, Salamanca', [{ name: 'Media de Salamanca', count: 2 }]],
      ['salamanca', [{ name: 'Antigua sin provincia', count: 1 }]],
      ['Londres, Reino Unido', [{ name: 'London Marathon', count: 1 }]],
    ]);
    expect(unplaced).toEqual([{ name: 'Carrera sin mapa', count: 1 }]);
  });
});

describe('distanceKm', () => {
  it('measures the straight line between two points', () => {
    const km = distanceKm({ lat: 40.416, lon: -3.703 }, { lat: 41.388, lon: 2.159 });
    expect(Math.round(km / 10)).toBe(50);
  });
});
