import { parseWorldLocation } from '@/features/dorsals/lib/countries';
import type { DorsalSummary } from '@dorsal/schemas';

export interface RaceOnSale {
  name: string;
  count: number;
}

export interface Place {
  location: string;
  lat: number;
  lon: number;
  races: RaceOnSale[];
}

export type Coordinates = Record<string, number[]>;

const key = (city: string) =>
  city
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .replace(/[^\p{Letter}\p{Number}_]+/gu, ' ')
    .trim();

/**
 * Agrupa los dorsales a la venta por localidad. `spain` va por `location` tal cual y `world` por
 * `"<país>:<ciudad normalizada>"`. Las carreras sin coordenadas salen en `unplaced`.
 */
export function groupByPlace(
  dorsals: Pick<DorsalSummary, 'race_name' | 'location'>[],
  spain: Coordinates,
  world: Coordinates,
): { places: Place[]; unplaced: RaceOnSale[] } {
  // Anuncios antiguos guardaron solo la ciudad («Sevilla»), sin provincia.
  const byCity = new Map(
    Object.entries(spain).map(([location, at]) => [key(location.split(',')[0] ?? ''), at]),
  );
  const places = new Map<string, Place>();
  const unplaced: RaceOnSale[] = [];
  const count = (races: RaceOnSale[], name: string) => {
    const race = races.find((r) => r.name === name);
    if (race) race.count += 1;
    else races.push({ name, count: 1 });
  };

  for (const { race_name, location } of dorsals) {
    const abroad = parseWorldLocation(location);
    const [lat, lon] =
      spain[location] ??
      (abroad ? world[`${abroad.countryCode}:${key(abroad.city)}`] : byCity.get(key(location))) ??
      [];
    if (lat === undefined || lon === undefined) {
      count(unplaced, race_name);
      continue;
    }
    const place = places.get(location) ?? { location, lat, lon, races: [] };
    places.set(location, place);
    count(place.races, race_name);
  }

  return { places: [...places.values()], unplaced };
}

/** Distancia en línea recta, en kilómetros. */
export function distanceKm(a: { lat: number; lon: number }, b: { lat: number; lon: number }) {
  const rad = Math.PI / 180;
  const h =
    Math.sin(((b.lat - a.lat) * rad) / 2) ** 2 +
    Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(((b.lon - a.lon) * rad) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
}
