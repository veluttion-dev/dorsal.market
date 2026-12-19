import { SPAIN_PROVINCES } from '@/features/dorsals/lib/spain-locations';
import { type Race, RaceCalendar } from '@dorsal/schemas';
import races2027 from '../data/races-2027.json';
import { normalize } from '../lib/filter-races';

/**
 * Las pruebas de cada año. Hoy salen de ficheros del repositorio (`data/races-<año>.json`),
 * validados con el esquema `Race`; es el único sitio que habría que cambiar si pasan a venir
 * de una API o de una tabla del back.
 */
const CALENDARS: Record<number, unknown> = {
  2027: races2027,
};

// Las webs oficiales escriben la provincia en cooficial; el catálogo de España la tiene en castellano.
const PROVINCE_ALIASES: Record<string, string> = {
  'araba/alava': 'Álava',
  araba: 'Álava',
  'castellon/castello': 'Castellón',
  castello: 'Castellón',
  'alicante/alacant': 'Alicante',
  alacant: 'Alicante',
  'valencia/valencia': 'Valencia',
  valencia: 'Valencia',
  guipuzcoa: 'Gipuzkoa',
  vizcaya: 'Bizkaia',
  baleares: 'Illes Balears',
  'islas baleares': 'Illes Balears',
  'a coruna': 'A Coruña',
  coruna: 'A Coruña',
  gerona: 'Girona',
  lerida: 'Lleida',
  orense: 'Ourense',
  'la coruna': 'A Coruña',
  tenerife: 'Santa Cruz de Tenerife',
  'gran canaria': 'Las Palmas',
  'islas canarias': 'Las Palmas',
};

const CANONICAL = new Map(
  SPAIN_PROVINCES.map((province) => [normalize(province.name), province.name]),
);

export function canonicalProvince(name: string): string | null {
  const key = normalize(name);
  return CANONICAL.get(key) ?? PROVINCE_ALIASES[key] ?? null;
}

export function getCalendarYears(): number[] {
  return Object.keys(CALENDARS)
    .map(Number)
    .sort((a, b) => a - b);
}

/** El año que se abre por defecto: el actual si tiene pruebas; si no, el siguiente con datos. */
export function defaultCalendarYear(now: Date = new Date()): number {
  const years = getCalendarYears();
  const current = now.getFullYear();
  return years.find((year) => year >= current) ?? years[years.length - 1] ?? current;
}

export function getRaces(year: number): Race[] | null {
  const raw = CALENDARS[year];
  if (raw === undefined) return null;
  return RaceCalendar.parse(raw)
    .map((race) => ({ ...race, province: canonicalProvince(race.province) ?? race.province }))
    .sort((a, b) => a.date.localeCompare(b.date) || a.name.localeCompare(b.name, 'es'));
}
