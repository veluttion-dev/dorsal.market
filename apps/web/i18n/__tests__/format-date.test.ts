import { describe, expect, it } from 'vitest';
import { formatDate, formatRaceDate } from '../format-date';

describe('formatRaceDate', () => {
  it.each([
    ['es', '01 may 2027'],
    ['en', '01 May 2027'],
    ['eu', '2027 mai. 01'],
    ['gl', '01 maio 2027'],
  ])('writes the date in %s', (locale, expected) => {
    expect(formatRaceDate('2027-05-01', locale)).toBe(expected);
  });

  it('shows a dash without a date', () => {
    expect(formatRaceDate(null, 'eu')).toBe('—');
  });

  it('keeps the time in the locales with their own month names', () => {
    const date = new Date('2027-01-09T08:05:00Z');
    const options = {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
      timeZone: 'UTC',
    } as const;
    expect(formatDate(date, 'gl', options)).toBe('09 xan., 08:05');
  });
});
