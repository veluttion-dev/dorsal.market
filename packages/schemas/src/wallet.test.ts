import { describe, expect, it } from 'vitest';
import { TopUpInput, WalletMovement, WalletSummary, WithdrawInput } from './wallet';

describe('WithdrawInput', () => {
  it('accepts a bank withdrawal with a spaced IBAN', () => {
    const result = WithdrawInput.safeParse({
      amount: 40,
      method: 'bank',
      destination: 'ES91 2100 0418 4502 0005 1332',
    });
    expect(result.success).toBe(true);
  });

  it('accepts a PayPal withdrawal with an email', () => {
    expect(
      WithdrawInput.safeParse({ amount: 5, method: 'paypal', destination: 'ana@example.com' })
        .success,
    ).toBe(true);
  });

  it.each([
    ['an amount under the minimum', { amount: 2, method: 'paypal', destination: 'a@b.co' }],
    ['more than two decimals', { amount: 10.123, method: 'paypal', destination: 'a@b.co' }],
    ['a bank method with an email', { amount: 10, method: 'bank', destination: 'a@b.co' }],
    [
      'a PayPal method with an IBAN',
      { amount: 10, method: 'paypal', destination: 'ES9121000418450200051332' },
    ],
    ['an unknown method', { amount: 10, method: 'cash', destination: 'x' }],
  ])('rejects %s', (_label, input) => {
    expect(WithdrawInput.safeParse(input).success).toBe(false);
  });
});

describe('TopUpInput', () => {
  it('accepts amounts inside the limits', () => {
    expect(TopUpInput.safeParse({ amount: 25 }).success).toBe(true);
  });

  it.each([[4.99], [501], [Number.NaN]])('rejects %s', (amount) => {
    expect(TopUpInput.safeParse({ amount }).success).toBe(false);
  });
});

describe('wallet responses', () => {
  it('coerces decimal strings, as the back serialises Decimal', () => {
    const summary = WalletSummary.parse({ available_amount: '12.50', pending_amount: '0' });
    expect(summary).toEqual({ currency: 'EUR', available_amount: 12.5, pending_amount: 0 });
  });

  it('parses a movement with a negative amount', () => {
    const movement = WalletMovement.parse({
      id: '7a1c2e4f-3b5d-4e6f-8a9b-0c1d2e3f4a50',
      type: 'WITHDRAWAL',
      amount: '-30.00',
      status: 'PENDING',
      description: null,
      created_at: '2026-12-19T10:00:00Z',
    });
    expect(movement.amount).toBe(-30);
  });
});
