import { VALIDATION_SOURCES } from '@/lib/validation-message';
import { describe, expect, it } from 'vitest';
import ca from '../../messages/ca.json';
import en from '../../messages/en.json';
import es from '../../messages/es.json';
import eu from '../../messages/eu.json';
import gl from '../../messages/gl.json';
import { DEFAULT_LOCALE, LOCALES, toLocale } from '../locales';

function flatten(node: object, prefix = ''): [string, string][] {
  return Object.entries(node).flatMap(([key, value]) =>
    typeof value === 'string'
      ? [[`${prefix}${key}`, value] as [string, string]]
      : flatten(value, `${prefix}${key}.`),
  );
}

// Huecos `{dato}` y `[DATO LEGAL]` que la traducción no puede perder.
const holes = (text: string) => (text.match(/\{\w+\}|\[[^\]]+\]/g) ?? []).sort();

const base = new Map(flatten(es));
const catalogs = { ca, en, eu, gl };

describe('message catalogs', () => {
  it('has a catalog for every offered locale', () => {
    expect(['es', ...Object.keys(catalogs)].sort()).toEqual([...LOCALES].sort());
  });

  it.each(Object.entries(catalogs))('%s has the same keys and holes as es', (_, catalog) => {
    const entries = flatten(catalog);
    expect(entries.map(([key]) => key).sort()).toEqual([...base.keys()].sort());
    for (const [key, text] of entries) {
      expect(holes(text), key).toEqual(holes(base.get(key) ?? ''));
    }
  });

  it('keeps the schema messages in sync with the Spanish catalog', () => {
    expect(es.validation).toEqual(VALIDATION_SOURCES);
  });

  it('falls back to Spanish for unknown locales', () => {
    expect(toLocale('fr')).toBe(DEFAULT_LOCALE);
    expect(toLocale(undefined)).toBe(DEFAULT_LOCALE);
    expect(toLocale('eu')).toBe('eu');
  });
});
