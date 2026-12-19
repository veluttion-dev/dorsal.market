import { describe, expect, it } from 'vitest';
import { Race } from './race';

const valid = {
  id: 'maraton-valencia-2027',
  name: 'Maratón Valencia',
  date: '2027-12-05',
  city: 'Valencia',
  province: 'Valencia',
  distances: ['42k', '10k'],
  url: 'https://example.org/maraton',
};

describe('Race', () => {
  it('accepts a complete race', () => {
    expect(Race.safeParse(valid).success).toBe(true);
  });

  it.each([
    ['without distances', { ...valid, distances: [] }],
    ['with an unknown distance', { ...valid, distances: ['100k'] }],
    ['with a badly formatted date', { ...valid, date: '05/12/2027' }],
    ['with a source that is not a URL', { ...valid, url: 'maraton' }],
  ])('rejects a race %s', (_label, input) => {
    expect(Race.safeParse(input).success).toBe(false);
  });
});
