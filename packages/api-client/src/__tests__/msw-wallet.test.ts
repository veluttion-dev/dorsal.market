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

  it('withdraws and keeps the movement pending', async () => {
    const before = await wallet.getSummary();
    const created = await wallet.withdraw({ amount: 30 }, 'key-1');

    expect(created).toMatchObject({ type: 'WITHDRAWAL', amount: -30, status: 'PENDING' });
    expect((await wallet.getSummary()).available_amount).toBe(before.available_amount - 30);
    expect((await wallet.listMovements()).items.some((m) => m.id === created.id)).toBe(true);
  });

  it('refuses to withdraw more than the available balance', async () => {
    await expect(wallet.withdraw({ amount: 1000 }, 'key-2')).rejects.toMatchObject({ status: 409 });
  });
});
