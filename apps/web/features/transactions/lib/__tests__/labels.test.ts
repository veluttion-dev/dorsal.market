import { describe, expect, it } from 'vitest';
import { formatEventDate } from '../labels';

describe('formatEventDate', () => {
  it('reads backend dates without offset as UTC', () => {
    expect(formatEventDate('2026-12-13T18:45:00')).toBe(formatEventDate('2026-12-13T18:45:00Z'));
  });
});
