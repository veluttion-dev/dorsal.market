import { Distance } from '@dorsal/schemas';
import { describe, expect, it } from 'vitest';
import { DISTANCE_TONE, distanceStyle } from '../lib/distance-colors';

function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = Number.parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (hi + 0.05) / (lo + 0.05);
}

describe('distance colors', () => {
  it('has a tone for every distance', () => {
    expect(Object.keys(DISTANCE_TONE).sort()).toEqual([...Distance.options].sort());
  });

  it('gives each distance a different color', () => {
    const backgrounds = Object.values(DISTANCE_TONE).map((tone) => tone.bg);
    expect(new Set(backgrounds).size).toBe(backgrounds.length);
  });

  it.each(Distance.options)('keeps %s text readable (4.5:1)', (distance) => {
    const { bg, fg } = DISTANCE_TONE[distance];
    expect(contrast(bg, fg)).toBeGreaterThanOrEqual(4.5);
  });

  it('falls back to the neutral tone without a distance', () => {
    expect(distanceStyle(undefined)).toEqual({ backgroundColor: '#CFCFCB', color: '#111111' });
  });
});
