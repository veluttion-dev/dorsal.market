import { describe, expect, it } from 'vitest';
import { WalletMovement, WalletSummary, WithdrawInput } from './wallet';

describe('WithdrawInput', () => {
  it('accepts an amount from the minimum', () => {
    expect(WithdrawInput.safeParse({ amount: 5 }).success).toBe(true);
  });

  it.each([[4.99], [10.123], [Number.NaN]])('rejects %s', (amount) => {
    expect(WithdrawInput.safeParse({ amount }).success).toBe(false);
  });
});

describe('wallet responses', () => {
  it('coerces decimal strings, as the back serialises Decimal', () => {
    const summary = WalletSummary.parse({
      available_amount: '12.50',
      pending_amount: '0',
      payouts_enabled: true,
    });
    expect(summary).toEqual({
      currency: 'EUR',
      available_amount: 12.5,
      pending_amount: 0,
      payouts_enabled: true,
    });
  });

  it('parses a movement with a negative amount and a timestamp without zone, as the back sends it', () => {
    const movement = WalletMovement.parse({
      id: '7a1c2e4f-3b5d-4e6f-8a9b-0c1d2e3f4a50',
      type: 'WITHDRAWAL',
      amount: '-30.00',
      status: 'PENDING',
      description: null,
      created_at: '2026-12-25T10:16:06.459918',
    });
    expect(movement.amount).toBe(-30);
  });
});
