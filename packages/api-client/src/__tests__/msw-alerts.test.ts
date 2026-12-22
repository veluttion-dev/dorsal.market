import { RACE_ALERT_LIMIT } from '@dorsal/schemas';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { AlertsHttpAdapter } from '../adapters/alerts-http';
import { NotFoundError, ValidationError } from '../errors';
import { createHttp } from '../http';
import { resetStore } from '../msw';
import { startMockServer } from '../msw/node';

const server = startMockServer(['alerts']);

beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));
afterEach(() => resetStore());
afterAll(() => server.close());

const OTHER_USER = '550e8400-e29b-41d4-a716-446655440002';
const baseUrl = 'http://localhost:8000';
const alerts = new AlertsHttpAdapter(createHttp({ baseUrl }));
const otherUserAlerts = new AlertsHttpAdapter(
  createHttp({ baseUrl, getAuthToken: () => `mock:${OTHER_USER}:ana@dorsal.market:Ana` }),
);

describe('alerts mock', () => {
  it('starts empty', async () => {
    expect(await alerts.list()).toEqual({ items: [], total: 0 });
  });

  it('follows a race and lists it', async () => {
    const created = await alerts.create({ race_name: '  Maratón Valencia ' });

    expect(created).toMatchObject({
      race_name: 'Maratón Valencia',
      active: true,
      last_notified_at: null,
    });
    expect((await alerts.list()).items).toEqual([created]);
  });

  it('is idempotent for the same race written differently and reactivates a paused alert', async () => {
    const first = await alerts.create({ race_name: 'Maratón Valencia' });
    await alerts.setActive(first.id, false);

    const again = await alerts.create({ race_name: 'maraton  valencia!' });

    expect(again.id).toBe(first.id);
    expect(again.active).toBe(true);
    expect((await alerts.list()).total).toBe(1);
  });

  it('pauses, resumes and deletes', async () => {
    const created = await alerts.create({ race_name: 'Zegama-Aizkorri' });

    expect((await alerts.setActive(created.id, false)).active).toBe(false);
    expect((await alerts.list()).items[0]?.active).toBe(false);
    expect((await alerts.setActive(created.id, true)).active).toBe(true);

    await alerts.remove(created.id);
    expect((await alerts.list()).total).toBe(0);
  });

  it('keeps each user’s alerts private: others get 404', async () => {
    const mine = await alerts.create({ race_name: 'Maratón Valencia' });

    expect((await otherUserAlerts.list()).total).toBe(0);
    await expect(otherUserAlerts.setActive(mine.id, false)).rejects.toBeInstanceOf(NotFoundError);
    await expect(otherUserAlerts.remove(mine.id)).rejects.toBeInstanceOf(NotFoundError);
    expect((await alerts.list()).items[0]?.active).toBe(true);
  });

  it('rejects the alert past the per-user limit but still follows an existing race', async () => {
    for (let i = 0; i < RACE_ALERT_LIMIT; i += 1) {
      await alerts.create({ race_name: `Carrera ${i} Madrid` });
    }

    await expect(alerts.create({ race_name: 'Una carrera de más' })).rejects.toBeInstanceOf(
      ValidationError,
    );
    expect((await alerts.create({ race_name: 'carrera 3 madrid' })).race_name).toBe(
      'Carrera 3 Madrid',
    );
  });

  it('answers 404 for an unknown alert', async () => {
    await expect(alerts.remove('0b6f4f1e-3c2a-4d8e-9a71-5e2c7d9f1a01')).rejects.toBeInstanceOf(
      NotFoundError,
    );
  });
});
