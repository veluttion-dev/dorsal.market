import { TopUpInput, type WalletMovement, WithdrawInput, normalizeIban } from '@dorsal/schemas';
import { http, HttpResponse } from 'msw';
import { currentUserId as currentIdentityUserId } from './identity';
import { mockStore } from './store';

// Comodín: en un túnel o en el móvil el navegador llama a `/backend-api` en vez de a localhost:8000.
const BASE = '*';

function movement(
  type: WalletMovement['type'],
  amount: number,
  description: string,
  daysAgo: number,
  status: WalletMovement['status'] = 'COMPLETED',
): WalletMovement {
  const created = new Date(Date.now() - daysAgo * 86_400_000);
  return {
    id: crypto.randomUUID(),
    type,
    amount,
    status,
    description,
    created_at: created.toISOString(),
  };
}

/** Cada usuario arranca con unos movimientos de ejemplo para poder probar las pantallas. */
function walletOf(userId: string) {
  let wallet = mockStore.wallets.get(userId);
  if (!wallet) {
    wallet = {
      pending_amount: 45,
      movements: [
        movement('SALE_RELEASED', 62, 'Venta · Media Maratón de Madrid', 9),
        movement('TOP_UP', 25, 'Recarga con tarjeta', 6),
        movement('WITHDRAWAL', -40, 'Retirada a cuenta bancaria', 3),
        movement('SALE_RELEASED', 38.5, 'Venta · 10K Valencia Ciudad del Running', 1),
      ],
    };
    mockStore.wallets.set(userId, wallet);
  }
  return wallet;
}

function availableOf(wallet: { movements: WalletMovement[] }) {
  const total = wallet.movements
    .filter((m) => m.status === 'COMPLETED' || m.amount < 0)
    .reduce((sum, m) => sum + m.amount, 0);
  return Math.round(total * 100) / 100;
}

function currentUserId(request: Request) {
  return currentIdentityUserId(request, mockStore.SEED_USER_ID) ?? mockStore.SEED_USER_ID;
}

export const walletHandlers = [
  http.get(`${BASE}/api/v1/wallet`, ({ request }) => {
    const wallet = walletOf(currentUserId(request));
    return HttpResponse.json({
      currency: 'EUR',
      available_amount: availableOf(wallet),
      pending_amount: wallet.pending_amount,
    });
  }),

  http.get(`${BASE}/api/v1/wallet/movements`, ({ request }) => {
    const url = new URL(request.url);
    const page = Number(url.searchParams.get('page') ?? '1');
    const pageSize = Number(url.searchParams.get('page_size') ?? '20');
    const all = [...walletOf(currentUserId(request)).movements].sort((a, b) =>
      b.created_at.localeCompare(a.created_at),
    );
    return HttpResponse.json({
      items: all.slice((page - 1) * pageSize, page * pageSize),
      total: all.length,
      page,
      page_size: pageSize,
      total_pages: all.length === 0 ? 0 : Math.ceil(all.length / pageSize),
    });
  }),

  http.post(`${BASE}/api/v1/wallet/withdrawals`, async ({ request }) => {
    const parsed = WithdrawInput.safeParse(await request.json());
    if (!parsed.success) {
      return HttpResponse.json({ detail: parsed.error.issues[0]?.message }, { status: 422 });
    }
    const wallet = walletOf(currentUserId(request));
    if (parsed.data.amount > availableOf(wallet)) {
      return HttpResponse.json({ detail: 'insufficient_funds' }, { status: 409 });
    }
    const destination =
      parsed.data.method === 'bank'
        ? `cuenta bancaria ·· ${normalizeIban(parsed.data.destination).slice(-4)}`
        : `PayPal · ${parsed.data.destination}`;
    const created = movement(
      'WITHDRAWAL',
      -parsed.data.amount,
      `Retirada a ${destination}`,
      0,
      'PENDING',
    );
    wallet.movements.push(created);
    return HttpResponse.json(created, { status: 201 });
  }),

  http.post(`${BASE}/api/v1/wallet/top-ups`, async ({ request }) => {
    const parsed = TopUpInput.safeParse(await request.json());
    if (!parsed.success) {
      return HttpResponse.json({ detail: parsed.error.issues[0]?.message }, { status: 422 });
    }
    const created = movement('TOP_UP', parsed.data.amount, 'Recarga con tarjeta', 0);
    walletOf(currentUserId(request)).movements.push(created);
    return HttpResponse.json(created, { status: 201 });
  }),
];
