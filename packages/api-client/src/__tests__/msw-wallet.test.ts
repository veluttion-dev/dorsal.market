import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { WalletHttpAdapter } from '../adapters/wallet-http';
import { createHttp } from '../http';
import { resetStore } from '../msw';
import { startMockServer } from '../msw/node';

const server = startMockServer(['wallet']);

beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));
afterEach(() => resetStore());
afterAll(() => server.close());

const wallet = new WalletHttpAdapter(createHttp({ baseUrl: 'http://localhost:8000' }));

describe('wallet mock', () => {
  it('starts with example movements and a balance computed from them', async () => {
    const summary = await wallet.getSummary();
    const page = await wallet.listMovements();

    expect(summary.pending_amount).toBe(45);
    expect(summary.available_amount).toBe(85.5);
    expect(page.items.length).toBe(4);
    // El más reciente primero.
    const dates = page.items.map((m) => m.created_at);
    expect(dates).toEqual([...dates].sort().reverse());
  });

  it('tops up and shows it in the balance and the history', async () => {
    const before = await wallet.getSummary();
    const created = await wallet.topUp({ amount: 20 });
    const after = await wallet.getSummary();

    expect(created.type).toBe('TOP_UP');
    expect(after.available_amount).toBe(before.available_amount + 20);
    expect((await wallet.listMovements()).items.some((m) => m.id === created.id)).toBe(true);
  });

  it('withdraws to a bank account and keeps the movement pending', async () => {
    const before = await wallet.getSummary();
    const created = await wallet.withdraw({
      amount: 30,
      method: 'bank',
      destination: 'ES91 2100 0418 4502 0005 1332',
    });

    expect(created).toMatchObject({ type: 'WITHDRAWAL', amount: -30, status: 'PENDING' });
    expect(created.description).toContain('1332');
    expect((await wallet.getSummary()).available_amount).toBe(before.available_amount - 30);
  });

  it('refuses to withdraw more than the available balance', async () => {
    await expect(
      wallet.withdraw({ amount: 1000, method: 'paypal', destination: 'ana@example.com' }),
    ).rejects.toMatchObject({ status: 409 });
  });
});
