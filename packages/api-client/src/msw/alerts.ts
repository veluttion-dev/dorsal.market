import {
  RACE_ALERT_LIMIT,
  type RaceAlert,
  hasEnoughRaceNameChars,
  normalizeRaceName,
} from '@dorsal/schemas';
import { http, HttpResponse } from 'msw';
import { currentUserId as currentIdentityUserId } from './identity';
import { mockStore } from './store';

// Comodín: en un túnel o en el móvil el navegador llama a `/backend-api` en vez de a localhost:8000.
const BASE = '*';

function currentUserId(request: Request) {
  return currentIdentityUserId(request, mockStore.SEED_USER_ID) ?? mockStore.SEED_USER_ID;
}

function alertsOf(userId: string) {
  let alerts = mockStore.alerts.get(userId);
  if (!alerts) {
    alerts = [];
    mockStore.alerts.set(userId, alerts);
  }
  return alerts;
}

const sameRace = (a: RaceAlert, name: string) =>
  normalizeRaceName(a.race_name) === normalizeRaceName(name);

/**
 * Mismas reglas que el back: crear es idempotente por carrera normalizada, hay un máximo por usuario
 * y las alertas ajenas no existen. No dispara avisos: el Catalog no tiene mock y es quien publica.
 */
export const alertsHandlers = [
  http.get(`${BASE}/api/v1/alerts`, ({ request }) => {
    const items = [...alertsOf(currentUserId(request))].sort((a, b) =>
      b.created_at.localeCompare(a.created_at),
    );
    return HttpResponse.json({ items, total: items.length });
  }),

  http.post(`${BASE}/api/v1/alerts`, async ({ request }) => {
    const body = (await request.json().catch(() => null)) as { race_name?: unknown } | null;
    const raceName = typeof body?.race_name === 'string' ? body.race_name.trim() : '';
    if (raceName.length < 3 || raceName.length > 120 || !hasEnoughRaceNameChars(raceName)) {
      return HttpResponse.json({ detail: 'Invalid race name' }, { status: 422 });
    }
    const alerts = alertsOf(currentUserId(request));
    const existing = alerts.find((a) => sameRace(a, raceName));
    if (existing) {
      existing.active = true;
      return HttpResponse.json(existing, { status: 200 });
    }
    if (alerts.length >= RACE_ALERT_LIMIT) {
      return HttpResponse.json(
        { detail: `A user can have at most ${RACE_ALERT_LIMIT} race alerts` },
        { status: 422 },
      );
    }
    const created: RaceAlert = {
      id: crypto.randomUUID(),
      race_name: raceName,
      active: true,
      created_at: new Date().toISOString(),
      last_notified_at: null,
    };
    alerts.push(created);
    return HttpResponse.json(created, { status: 201 });
  }),

  http.patch(`${BASE}/api/v1/alerts/:id`, async ({ request, params }) => {
    const found = alertsOf(currentUserId(request)).find((a) => a.id === params.id);
    if (!found) return HttpResponse.json({ detail: 'Race alert not found' }, { status: 404 });
    const body = (await request.json().catch(() => null)) as { active?: unknown } | null;
    if (typeof body?.active !== 'boolean') {
      return HttpResponse.json({ detail: 'active is required' }, { status: 422 });
    }
    found.active = body.active;
    return HttpResponse.json(found);
  }),

  http.delete(`${BASE}/api/v1/alerts/:id`, ({ request, params }) => {
    const alerts = alertsOf(currentUserId(request));
    const index = alerts.findIndex((a) => a.id === params.id);
    if (index === -1) return HttpResponse.json({ detail: 'Race alert not found' }, { status: 404 });
    alerts.splice(index, 1);
    return new HttpResponse(null, { status: 204 });
  }),
];
