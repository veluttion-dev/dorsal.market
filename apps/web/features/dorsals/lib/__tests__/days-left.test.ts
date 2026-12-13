import { describe, expect, it } from 'vitest';
import { daysUntilRace } from '../days-left';

describe('daysUntilRace', () => {
  it('cuenta días naturales en hora de España', () => {
    // 23:30 UTC del día 9 ya es día 10 en Madrid.
    expect(daysUntilRace('2026-12-31', new Date('2026-12-09T23:30:00Z'))).toBe(21);
  });

  it('no muestra contador sin fecha o con la carrera pasada', () => {
    expect(daysUntilRace(null)).toBeNull();
    expect(daysUntilRace('2026-01-01', new Date('2026-12-09T12:00:00Z'))).toBeNull();
  });
});
