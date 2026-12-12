import { describe, expect, it } from 'vitest';
import { PHONE_NUMBER_MESSAGE, PhoneNumber, todayIsoDate } from '../common';

describe('PhoneNumber', () => {
  it.each([
    ['+34 600 123 456', '+34 600 123 456'],
    ['612345678', '612345678'],
    [' 612345678 ', '612345678'],
    ['+34600999888', '+34600999888'],
    ['600 12 34 56', '600 12 34 56'],
    ['123456789012345', '123456789012345'],
  ])('accepts %j', (input, expected) => {
    expect(PhoneNumber.parse(input)).toBe(expected);
  });

  it.each([
    ['8 digits', '61234567'],
    ['16 digits', '1234567890123456'],
    ['double space', '600  123 456'],
    ['letters', '600abc456'],
    ['plus in the middle', '600+123456'],
    ['empty', ''],
    ['only plus', '+'],
    ['dashes', '600-123-456'],
  ])('rejects %s', (_label, input) => {
    const result = PhoneNumber.safeParse(input);

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.message).toBe(PHONE_NUMBER_MESSAGE);
    }
  });

  it('gives a Spanish message with an example', () => {
    expect(PHONE_NUMBER_MESSAGE).toMatch(/de 9 a 15 dígitos/);
    expect(PHONE_NUMBER_MESSAGE).toMatch(/\+34 600 123 456/);
  });
});

describe('todayIsoDate', () => {
  it('formats the local date with zero padding', () => {
    expect(todayIsoDate(new Date(2027, 0, 5, 12, 0, 0))).toBe('2027-01-05');
  });

  it('uses the local calendar day, not UTC, near midnight', () => {
    expect(todayIsoDate(new Date(2026, 11, 31, 23, 59, 59))).toBe('2026-12-31');
    expect(todayIsoDate(new Date(2027, 0, 1, 0, 0, 1))).toBe('2027-01-01');
  });

  it('pads two-digit months and days without extra zeros', () => {
    expect(todayIsoDate(new Date(2026, 9, 12))).toBe('2026-10-12');
  });

  it('defaults to the current date', () => {
    expect(todayIsoDate()).toBe(todayIsoDate(new Date()));
    expect(todayIsoDate()).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});
