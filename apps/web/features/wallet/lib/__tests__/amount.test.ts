import { describe, expect, it } from 'vitest';
import { parseAmount } from '../amount';

describe('parseAmount', () => {
  it.each([
    ['12', 12],
    ['12,5', 12.5],
    ['12.50', 12.5],
    [' 7,05 ', 7.05],
  ])('reads %s', (raw, expected) => {
    expect(parseAmount(raw)).toBe(expected);
  });

  it.each([[''], ['abc'], ['1,234'], ['-5'], ['5 €']])('rejects %j', (raw) => {
    expect(parseAmount(raw)).toBeNaN();
  });
});
