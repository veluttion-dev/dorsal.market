import { describe, expect, it, vi } from 'vitest';
import { AlertsHttpAdapter } from '../adapters/alerts-http';
import type { HttpClient } from '../http';

function createHttpStub(overrides: Partial<Record<keyof HttpClient, unknown>> = {}): HttpClient {
  return {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    patch: vi.fn(),
    delete: vi.fn(),
    ...overrides,
  } as HttpClient;
}

// Forma real de `RaceAlertSchema` del back.
const backendAlert = {
  id: '1869a9c2-945a-4056-8702-da6a4790c5c0',
  race_name: 'Maratón Valencia',
  active: true,
  created_at: '2026-12-22T08:36:49.296502',
  last_notified_at: null,
};

describe('AlertsHttpAdapter', () => {
  it('posts the trimmed race name to api/v1/alerts and parses the alert', async () => {
    const post = vi.fn().mockResolvedValue(backendAlert);
    const adapter = new AlertsHttpAdapter(createHttpStub({ post }));

    const alert = await adapter.create({ race_name: '  Maratón Valencia ' });

    expect(post).toHaveBeenCalledWith('api/v1/alerts', { body: { race_name: 'Maratón Valencia' } });
    expect(alert).toEqual(backendAlert);
  });

  it('does not call the back with a name that is too short', async () => {
    const post = vi.fn();
    const adapter = new AlertsHttpAdapter(createHttpStub({ post }));

    await expect(adapter.create({ race_name: 'ab' })).rejects.toThrow();
    expect(post).not.toHaveBeenCalled();
  });

  it('lists items with their total', async () => {
    const get = vi.fn().mockResolvedValue({ items: [backendAlert], total: 1 });
    const adapter = new AlertsHttpAdapter(createHttpStub({ get }));

    expect(await adapter.list()).toEqual({ items: [backendAlert], total: 1 });
    expect(get).toHaveBeenCalledWith('api/v1/alerts');
  });

  it('patches active and deletes by id', async () => {
    const patch = vi.fn().mockResolvedValue({ ...backendAlert, active: false });
    const del = vi.fn().mockResolvedValue(undefined);
    const adapter = new AlertsHttpAdapter(createHttpStub({ patch, delete: del }));

    expect((await adapter.setActive(backendAlert.id, false)).active).toBe(false);
    expect(patch).toHaveBeenCalledWith(`api/v1/alerts/${backendAlert.id}`, {
      body: { active: false },
    });
    await adapter.remove(backendAlert.id);
    expect(del).toHaveBeenCalledWith(`api/v1/alerts/${backendAlert.id}`);
  });
});
