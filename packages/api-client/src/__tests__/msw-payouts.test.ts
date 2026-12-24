import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { resetStore } from '../msw';
import { startMockServer } from '../msw/node';

const BASE = 'http://localhost:8000';
const server = startMockServer(['users', 'transactions']);

beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));
afterEach(() => resetStore());
afterAll(() => server.close());

describe('MSW seller payouts status', () => {
  it('reports the payouts as enabled in the profile once the seller has onboarded', async () => {
    const headers = {
      authorization: 'Bearer mock:550e8400-e29b-41d4-a716-446655440098:lu%40example.com:Lu',
    };

    const before = await (await fetch(`${BASE}/api/v1/me`, { headers })).json();
    expect(before.payouts_status ?? 'not_started').toBe('not_started');

    const onboarded = await fetch(`${BASE}/api/v1/sellers/onboard`, { method: 'POST', headers });
    expect((await onboarded.json()).charges_enabled).toBe(true);

    const after = await (await fetch(`${BASE}/api/v1/me`, { headers })).json();
    expect(after.payouts_status).toBe('enabled');
  });
});
