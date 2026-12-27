import {
  AdminDisputePage,
  BuyerTransactionDetail,
  DISPUTE_IMAGE_MAX_BYTES,
  Dispute,
  DisputeImageUpload,
  DisputeMessage,
  DisputeThread,
  MyDisputePage,
} from '@dorsal/schemas';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { TransactionsHttpAdapter } from '../adapters';
import { ApiError, NotFoundError, ValidationError } from '../errors';
import { createHttp } from '../http';
import { resetStore } from '../msw';
import { startMockServer } from '../msw/node';
import { mockStore } from '../msw/store';

const BASE = 'http://localhost:8000';
const BUYER_ID = '550e8400-e29b-41d4-a716-446655440002';
const STRANGER_ID = '550e8400-e29b-41d4-a716-446655440077';
const REASON = 'El vendedor no ha hecho el cambio de titular en la web de la carrera';

const server = startMockServer(['transactions']);

beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));
afterEach(() => {
  resetStore();
  vi.useRealTimers();
});
afterAll(() => server.close());

const as = (userId: string) => ({ 'x-user-id': userId, 'content-type': 'application/json' });

// Sin `userId`, el mock usa el usuario demo (`mockStore.SEED_USER_ID`), que actua como vendedor.
async function call(path: string, init: { userId?: string; method?: string; body?: unknown } = {}) {
  return fetch(`${BASE}${path}`, {
    method: init.method ?? (init.body === undefined ? 'GET' : 'POST'),
    headers: init.userId ? as(init.userId) : { 'content-type': 'application/json' },
    body: init.body === undefined ? null : JSON.stringify(init.body),
  });
}

async function reserveAsBuyer() {
  const res = await call('/api/v1/transactions', {
    userId: BUYER_ID,
    body: { dorsal_id: '55555555-5555-4555-8555-555555555555' },
  });
  const { transaction_id } = (await res.json()) as { transaction_id: string };
  return transaction_id;
}

async function openDispute(transactionId: string, reason = REASON) {
  const res = await call(`/api/v1/transactions/${transactionId}/dispute`, {
    userId: BUYER_ID,
    body: { reason },
  });
  return { res, body: await res.json() };
}

async function disputeIdOf(transactionId: string) {
  const res = await call(`/api/v1/transactions/${transactionId}/dispute`, { userId: BUYER_ID });
  return DisputeThread.parse(await res.json()).dispute_id;
}

// El admin del mock es el usuario demo; solo quien la tiene asignada puede escribir y resolver.
async function assignToMe(disputeId: string) {
  await call(`/api/v1/admin/disputes/${disputeId}/assignee`, {
    body: { admin_id: mockStore.SEED_USER_ID, expected_admin_id: null },
  });
  return disputeId;
}

describe('MSW disputes: opening', () => {
  it('opens a dispute with the backend Dispute shape and moves the transaction to IN_DISPUTE', async () => {
    const txId = await reserveAsBuyer();

    const { res, body } = await openDispute(txId, `  ${REASON}  `);

    expect(res.status).toBe(201);
    const dispute = Dispute.parse(body);
    expect(dispute).toMatchObject({
      transaction_id: txId,
      opened_by: BUYER_ID,
      reason: REASON,
      status: 'open',
    });
    const detail = await call(`/api/v1/transactions/buyer/${txId}`, { userId: BUYER_ID });
    expect(BuyerTransactionDetail.parse(await detail.json()).status).toBe('IN_DISPUTE');
  });

  it('answers 409 when a dispute is opened twice', async () => {
    const txId = await reserveAsBuyer();
    await openDispute(txId);

    const { res, body } = await openDispute(txId);

    expect(res.status).toBe(409);
    expect(body).toEqual({ detail: 'Cannot open dispute: current status is IN_DISPUTE' });
  });

  it('answers 404 for an unknown transaction', async () => {
    const { res } = await openDispute('12121212-1212-4121-8121-121212121212');

    expect(res.status).toBe(404);
  });
});

describe('MSW disputes: participant thread', () => {
  it('returns the thread with the viewer role of buyer and seller', async () => {
    const txId = await reserveAsBuyer();
    await openDispute(txId);

    const asBuyer = DisputeThread.parse(
      await (await call(`/api/v1/transactions/${txId}/dispute`, { userId: BUYER_ID })).json(),
    );
    const asSeller = DisputeThread.parse(
      await (await call(`/api/v1/transactions/${txId}/dispute`)).json(),
    );

    expect(asBuyer).toMatchObject({
      viewer_role: 'buyer',
      can_post: true,
      status: 'open',
      reason: REASON,
      messages: [],
    });
    expect(asBuyer.transaction).toMatchObject({
      transaction_id: txId,
      status: 'IN_DISPUTE',
      amount_eur: '45.00',
      buyer_id: BUYER_ID,
      buyer_name: 'Ana Buyer',
    });
    expect(asSeller.viewer_role).toBe('seller');
  });

  it('answers 403 to a user who is not a party', async () => {
    const txId = await reserveAsBuyer();
    await openDispute(txId);

    const res = await call(`/api/v1/transactions/${txId}/dispute`, { userId: STRANGER_ID });

    expect(res.status).toBe(403);
    expect(await res.json()).toEqual({
      detail: 'Solo el comprador o el vendedor pueden acceder a la disputa',
    });
  });

  it('answers 404 when the transaction has no dispute', async () => {
    const txId = await reserveAsBuyer();

    const res = await call(`/api/v1/transactions/${txId}/dispute`, { userId: BUYER_ID });

    expect(res.status).toBe(404);
    expect(await res.json()).toEqual({ detail: `No dispute for transaction ${txId}` });
  });
});

describe('MSW disputes: messages', () => {
  it('appends trimmed messages from buyer and seller in order', async () => {
    const txId = await reserveAsBuyer();
    await openDispute(txId);

    const fromBuyer = await call(`/api/v1/transactions/${txId}/dispute/messages`, {
      userId: BUYER_ID,
      body: { body: '  ¿Has hecho ya el cambio?  ' },
    });
    const fromSeller = await call(`/api/v1/transactions/${txId}/dispute/messages`, {
      body: { body: 'Sí, el lunes por la mañana.' },
    });

    expect(fromBuyer.status).toBe(201);
    expect(DisputeMessage.parse(await fromBuyer.json())).toMatchObject({
      author_id: BUYER_ID,
      author_role: 'buyer',
      author_name: 'Ana Buyer',
      body: '¿Has hecho ya el cambio?',
    });
    expect(fromSeller.status).toBe(201);
    const thread = DisputeThread.parse(
      await (await call(`/api/v1/transactions/${txId}/dispute`, { userId: BUYER_ID })).json(),
    );
    expect(thread.messages.map((m) => m.author_role)).toEqual(['buyer', 'seller']);
    expect(thread.status).toBe('open');
  });

  it.each([
    ['empty', ''],
    ['blank', '   '],
    ['2001 chars', 'a'.repeat(2001)],
  ])('answers 422 for a %s message', async (_label, body) => {
    const txId = await reserveAsBuyer();
    await openDispute(txId);

    const res = await call(`/api/v1/transactions/${txId}/dispute/messages`, {
      userId: BUYER_ID,
      body: { body },
    });

    expect(res.status).toBe(422);
  });

  it('accepts a message of exactly 2000 chars', async () => {
    const txId = await reserveAsBuyer();
    await openDispute(txId);

    const res = await call(`/api/v1/transactions/${txId}/dispute/messages`, {
      userId: BUYER_ID,
      body: { body: 'a'.repeat(2000) },
    });

    expect(res.status).toBe(201);
  });

  it('answers 403 to a stranger and 404 without dispute', async () => {
    const txId = await reserveAsBuyer();

    const noDispute = await call(`/api/v1/transactions/${txId}/dispute/messages`, {
      userId: BUYER_ID,
      body: { body: 'Hola' },
    });
    await openDispute(txId);
    const stranger = await call(`/api/v1/transactions/${txId}/dispute/messages`, {
      userId: STRANGER_ID,
      body: { body: 'Hola' },
    });

    expect(noDispute.status).toBe(404);
    expect(stranger.status).toBe(403);
  });

  it('lets the assigned admin write while the dispute is in review', async () => {
    const txId = await reserveAsBuyer();
    await openDispute(txId);
    const disputeId = await assignToMe(await disputeIdOf(txId));

    const res = await call(`/api/v1/admin/disputes/${disputeId}/messages`, {
      body: { body: 'Comprador, ¿te ha llegado el email de la organización?' },
    });

    expect(res.status).toBe(201);
    expect(DisputeMessage.parse(await res.json())).toMatchObject({
      author_role: 'admin',
      author_name: null,
    });
    const thread = DisputeThread.parse(
      await (await call(`/api/v1/admin/disputes/${disputeId}`)).json(),
    );
    expect(thread.status).toBe('admin_reviewing');
    expect(thread.viewer_role).toBe('admin');
    expect(thread.can_post).toBe(true);
  });

  it('answers 404 for an unknown admin dispute', async () => {
    const unknown = '12121212-1212-4121-8121-121212121212';

    expect((await call(`/api/v1/admin/disputes/${unknown}`)).status).toBe(404);
    expect(
      (await call(`/api/v1/admin/disputes/${unknown}/messages`, { body: { body: 'Hola' } })).status,
    ).toBe(404);
  });
});

describe('MSW disputes: resolution', () => {
  it.each([
    ['buyer', 'resolved_buyer', 'REFUNDED_TO_BUYER'],
    ['seller', 'resolved_seller', 'RELEASED_TO_SELLER'],
  ] as const)(
    'resolves in favour of the %s with a 204 and closes the thread',
    async (resolution, disputeStatus, txStatus) => {
      const txId = await reserveAsBuyer();
      await openDispute(txId);
      const disputeId = await assignToMe(await disputeIdOf(txId));

      const res = await call(`/api/v1/admin/disputes/${disputeId}/resolve`, {
        body: { resolution, notes: '  Decisión tomada tras revisar la prueba  ' },
      });

      expect(res.status).toBe(204);
      expect(await res.text()).toBe('');
      const thread = DisputeThread.parse(
        await (await call(`/api/v1/transactions/${txId}/dispute`, { userId: BUYER_ID })).json(),
      );
      expect(thread).toMatchObject({
        status: disputeStatus,
        can_post: false,
        resolution_notes: 'Decisión tomada tras revisar la prueba',
      });
      expect(thread.resolved_at).not.toBeNull();
      expect(thread.transaction.status).toBe(txStatus);
    },
  );

  it('answers 409 to messages and a second resolution after resolving', async () => {
    const txId = await reserveAsBuyer();
    await openDispute(txId);
    const disputeId = await assignToMe(await disputeIdOf(txId));
    await call(`/api/v1/admin/disputes/${disputeId}/resolve`, {
      body: { resolution: 'buyer', notes: 'Reembolso por falta de prueba' },
    });

    const message = await call(`/api/v1/transactions/${txId}/dispute/messages`, {
      userId: BUYER_ID,
      body: { body: 'Gracias' },
    });
    const again = await call(`/api/v1/admin/disputes/${disputeId}/resolve`, {
      body: { resolution: 'seller', notes: 'Cambio de opinión' },
    });

    expect(message.status).toBe(409);
    expect(await message.json()).toEqual({
      detail: 'La disputa está cerrada y no admite mensajes',
    });
    expect(again.status).toBe(409);
  });

  it('answers 422 for an unknown resolution', async () => {
    const txId = await reserveAsBuyer();
    await openDispute(txId);
    const disputeId = await assignToMe(await disputeIdOf(txId));

    const res = await call(`/api/v1/admin/disputes/${disputeId}/resolve`, {
      body: { resolution: 'split', notes: 'Mitad para cada uno' },
    });

    expect(res.status).toBe(422);
  });

  it('is consumed by TransactionsHttpAdapter.resolveDispute as void', async () => {
    const txId = await reserveAsBuyer();
    await openDispute(txId);
    const disputeId = await assignToMe(await disputeIdOf(txId));
    const adapter = new TransactionsHttpAdapter(createHttp({ baseUrl: BASE }));

    await expect(
      adapter.resolveDispute(disputeId, { resolution: 'seller', notes: 'Cambio acreditado' }),
    ).resolves.toBeUndefined();
  });
});

describe('MSW disputes: assignment', () => {
  it('refuses to resolve an unassigned dispute and to take it twice', async () => {
    const txId = await reserveAsBuyer();
    await openDispute(txId);
    const disputeId = await disputeIdOf(txId);

    const early = await call(`/api/v1/admin/disputes/${disputeId}/resolve`, {
      body: { resolution: 'buyer', notes: 'Sin asignar todavía' },
    });
    await assignToMe(disputeId);
    const again = await call(`/api/v1/admin/disputes/${disputeId}/assignee`, {
      body: { admin_id: STRANGER_ID, expected_admin_id: null },
    });

    expect(early.status).toBe(403);
    expect(again.status).toBe(409);
  });

  it('lists only the disputes assigned to me', async () => {
    const txId = await reserveAsBuyer();
    await openDispute(txId);
    const adapter = new TransactionsHttpAdapter(createHttp({ baseUrl: BASE }));

    expect((await adapter.listAdminDisputes({ mine: true })).total).toBe(0);
    await assignToMe(await disputeIdOf(txId));

    const mine = await adapter.listAdminDisputes({ mine: true });
    expect(mine.items[0]?.assigned_admin_id).toBe(mockStore.SEED_USER_ID);
  });
});

describe('MSW disputes: listings', () => {
  async function seedThreeDisputes() {
    vi.useFakeTimers({ toFake: ['Date'] });
    const ids: string[] = [];
    for (const [i, day] of ['2026-12-01', '2026-12-02', '2026-12-03'].entries()) {
      vi.setSystemTime(new Date(`${day}T10:00:00Z`));
      const txId = await reserveAsBuyer();
      await openDispute(txId, `${REASON} (${i + 1})`);
      ids.push(await assignToMe(await disputeIdOf(txId)));
    }
    // La segunda queda resuelta.
    await call(`/api/v1/admin/disputes/${ids[1]}/resolve`, {
      body: { resolution: 'buyer', notes: 'Reembolso por falta de prueba' },
    });
    vi.useRealTimers();
    return ids;
  }

  async function adminList(query: string) {
    const res = await call(`/api/v1/admin/disputes${query}`);
    return { res, body: await res.json() };
  }

  it('lists open disputes by default, oldest first', async () => {
    const [first, , third] = await seedThreeDisputes();

    const { res, body } = await adminList('');

    expect(res.status).toBe(200);
    const page = AdminDisputePage.parse(body);
    expect(page.items.map((item) => item.dispute_id)).toEqual([first, third]);
    expect(page).toMatchObject({ total: 2, page: 1, page_size: 20, total_pages: 1 });
  });

  it('lists resolved disputes', async () => {
    const [, second] = await seedThreeDisputes();

    const page = AdminDisputePage.parse((await adminList('?status=resolved')).body);

    expect(page.items.map((item) => item.dispute_id)).toEqual([second]);
    expect(page.items[0]?.status).toBe('resolved_buyer');
    expect(page.items[0]?.resolved_at).not.toBeNull();
  });

  it('lists all disputes, newest first, with pagination', async () => {
    const [first, second, third] = await seedThreeDisputes();

    const all = AdminDisputePage.parse((await adminList('?status=all')).body);
    const secondPage = AdminDisputePage.parse(
      (await adminList('?status=all&page=2&page_size=2')).body,
    );

    expect(all.items.map((item) => item.dispute_id)).toEqual([third, second, first]);
    expect(secondPage).toMatchObject({ total: 3, page: 2, page_size: 2, total_pages: 2 });
    expect(secondPage.items.map((item) => item.dispute_id)).toEqual([first]);
  });

  it('answers 422 with a FastAPI error list for an invalid status', async () => {
    const { res, body } = await adminList('?status=admin_reviewing');

    expect(res.status).toBe(422);
    expect(body.detail[0]).toMatchObject({ loc: ['query', 'status'], type: 'enum' });
  });

  it('surfaces the 422 as a ValidationError through the adapter', async () => {
    const adapter = new TransactionsHttpAdapter(createHttp({ baseUrl: BASE }));

    await expect(
      // @ts-expect-error: valor fuera del contrato para comprobar el 422 del mock.
      adapter.listAdminDisputes({ status: 'pending' }),
    ).rejects.toBeInstanceOf(ValidationError);
  });

  it('lists my disputes as buyer, newest first, and hides them from strangers', async () => {
    const [first, second, third] = await seedThreeDisputes();

    const mine = MyDisputePage.parse(
      await (await call('/api/v1/me/disputes', { userId: BUYER_ID })).json(),
    );
    const asSeller = MyDisputePage.parse(await (await call('/api/v1/me/disputes')).json());
    const stranger = MyDisputePage.parse(
      await (await call('/api/v1/me/disputes', { userId: STRANGER_ID })).json(),
    );

    expect(mine.items.map((item) => item.dispute_id)).toEqual([third, second, first]);
    expect(mine.items.every((item) => item.my_role === 'buyer')).toBe(true);
    expect(mine.items[1]).toMatchObject({
      status: 'resolved_buyer',
      transaction_status: 'REFUNDED_TO_BUYER',
      race_name: 'San Silvestre Madrid',
    });
    expect(asSeller.items.every((item) => item.my_role === 'seller')).toBe(true);
    expect(asSeller.total).toBe(3);
    expect(stranger).toMatchObject({ items: [], total: 0, total_pages: 0 });
  });
});

function image(name: string, type = 'image/png') {
  return new File([new Uint8Array([0x89, 0x50, 0x4e, 0x47])], name, { type });
}

async function upload(path: string, file: File | null, userId?: string) {
  const form = new FormData();
  if (file) form.append('file', file);
  return fetch(`${BASE}${path}`, {
    method: 'POST',
    headers: userId ? { 'x-user-id': userId } : {},
    body: form,
  });
}

async function uploadAsBuyer(txId: string, file: File) {
  const res = await upload(`/api/v1/transactions/${txId}/dispute/images`, file, BUYER_ID);
  return DisputeImageUpload.parse(await res.json()).image_key;
}

describe('MSW disputes: images', () => {
  it.each([
    ['PNG', 'image/png'],
    ['JPEG', 'image/jpeg'],
    ['WEBP', 'image/webp'],
    ['GIF', 'image/gif'],
  ])('uploads a %s image for a participant with 201 {image_key}', async (_label, type) => {
    const txId = await reserveAsBuyer();
    await openDispute(txId);

    const res = await upload(
      `/api/v1/transactions/${txId}/dispute/images`,
      image('captura', type),
      BUYER_ID,
    );

    expect(res.status).toBe(201);
    expect(DisputeImageUpload.parse(await res.json()).image_key).toMatch(/^disputes\//);
  });

  it('answers 415 for a non image file and 413 over 3 MB, with Spanish details', async () => {
    const txId = await reserveAsBuyer();
    await openDispute(txId);
    const path = `/api/v1/transactions/${txId}/dispute/images`;

    const pdf = await upload(path, image('justificante.pdf', 'application/pdf'), BUYER_ID);
    const big = await upload(
      path,
      new File([new Uint8Array(DISPUTE_IMAGE_MAX_BYTES + 1)], 'enorme.png', { type: 'image/png' }),
      BUYER_ID,
    );
    const exact = await upload(
      path,
      new File([new Uint8Array(DISPUTE_IMAGE_MAX_BYTES)], 'justa.png', { type: 'image/png' }),
      BUYER_ID,
    );

    expect(pdf.status).toBe(415);
    expect(await pdf.json()).toEqual({
      detail: 'Formato de imagen no admitido: usa PNG, JPEG, WEBP o GIF',
    });
    expect(big.status).toBe(413);
    expect(await big.json()).toEqual({ detail: 'La imagen supera el máximo de 3 MB' });
    expect(exact.status).toBe(201);
  });

  it('answers 422 without the file field', async () => {
    const txId = await reserveAsBuyer();
    await openDispute(txId);

    const res = await upload(`/api/v1/transactions/${txId}/dispute/images`, null, BUYER_ID);

    expect(res.status).toBe(422);
  });

  it('answers 403 to a stranger and 404 without dispute', async () => {
    const txId = await reserveAsBuyer();
    const path = `/api/v1/transactions/${txId}/dispute/images`;

    const noDispute = await upload(path, image('a.png'), BUYER_ID);
    await openDispute(txId);
    const stranger = await upload(path, image('a.png'), STRANGER_ID);

    expect(noDispute.status).toBe(404);
    expect(stranger.status).toBe(403);
  });

  it('answers 409 to uploads once the dispute is resolved', async () => {
    const txId = await reserveAsBuyer();
    await openDispute(txId);
    const disputeId = await assignToMe(await disputeIdOf(txId));
    await call(`/api/v1/admin/disputes/${disputeId}/resolve`, {
      body: { resolution: 'buyer', notes: 'Reembolso por falta de prueba' },
    });

    const participant = await upload(
      `/api/v1/transactions/${txId}/dispute/images`,
      image('a.png'),
      BUYER_ID,
    );
    const admin = await upload(`/api/v1/admin/disputes/${disputeId}/images`, image('a.png'));

    expect(participant.status).toBe(409);
    expect(await participant.json()).toEqual({
      detail: 'La disputa está cerrada y no admite mensajes',
    });
    expect(admin.status).toBe(409);
  });

  it('posts a message with only images and returns them in the thread with a displayable url', async () => {
    const txId = await reserveAsBuyer();
    await openDispute(txId);
    const first = await uploadAsBuyer(txId, image('captura.png'));
    const second = await uploadAsBuyer(txId, image('email.jpg', 'image/jpeg'));

    const res = await call(`/api/v1/transactions/${txId}/dispute/messages`, {
      userId: BUYER_ID,
      body: { body: '   ', image_keys: [first, second] },
    });

    expect(res.status).toBe(201);
    const message = DisputeMessage.parse(await res.json());
    expect(message.body).toBe('');
    expect(message.images.map((img) => img.key)).toEqual([first, second]);
    expect(message.images[0]?.url).toMatch(/^data:image\/png;base64,/);
    expect(message.images[1]?.url).toMatch(/^data:image\/jpeg;base64,/);
    const thread = DisputeThread.parse(
      await (await call(`/api/v1/transactions/${txId}/dispute`)).json(),
    );
    expect(thread.messages[0]?.images).toEqual(message.images);
  });

  it('returns images: [] for text-only messages', async () => {
    const txId = await reserveAsBuyer();
    await openDispute(txId);

    const res = await call(`/api/v1/transactions/${txId}/dispute/messages`, {
      userId: BUYER_ID,
      body: { body: 'Solo texto' },
    });

    expect((await res.json()).images).toEqual([]);
  });

  it.each([
    ['no text and no images', { body: '', image_keys: [] }],
    ['an unknown image key', { body: 'Hola', image_keys: ['disputes/inventada'] }],
    ['image_keys not a list', { body: 'Hola', image_keys: 'k1' }],
  ])('answers 422 for a message with %s', async (_label, body) => {
    const txId = await reserveAsBuyer();
    await openDispute(txId);

    const res = await call(`/api/v1/transactions/${txId}/dispute/messages`, {
      userId: BUYER_ID,
      body,
    });

    expect(res.status).toBe(422);
  });

  it('answers 422 for more than 3 images', async () => {
    const txId = await reserveAsBuyer();
    await openDispute(txId);
    const keys = [];
    for (const name of ['1.png', '2.png', '3.png', '4.png']) {
      keys.push(await uploadAsBuyer(txId, image(name)));
    }

    const res = await call(`/api/v1/transactions/${txId}/dispute/messages`, {
      userId: BUYER_ID,
      body: { body: 'Muchas capturas', image_keys: keys },
    });

    expect(res.status).toBe(422);
    expect(await res.json()).toEqual({ detail: 'Puedes adjuntar como máximo 3 imágenes' });
  });

  it('rejects an image key uploaded for another dispute', async () => {
    const txA = await reserveAsBuyer();
    const txB = await reserveAsBuyer();
    await openDispute(txA);
    await openDispute(txB);
    const fromA = await uploadAsBuyer(txA, image('a.png'));

    const res = await call(`/api/v1/transactions/${txB}/dispute/messages`, {
      userId: BUYER_ID,
      body: { body: 'Hola', image_keys: [fromA] },
    });

    expect(res.status).toBe(422);
  });

  it('lets the admin upload and post images by dispute id', async () => {
    const txId = await reserveAsBuyer();
    await openDispute(txId);
    const disputeId = await assignToMe(await disputeIdOf(txId));

    const uploaded = await upload(
      `/api/v1/admin/disputes/${disputeId}/images`,
      image('ampliada.webp', 'image/webp'),
    );
    const { image_key } = DisputeImageUpload.parse(await uploaded.json());
    const res = await call(`/api/v1/admin/disputes/${disputeId}/messages`, {
      body: { body: 'Os adjunto la captura ampliada', image_keys: [image_key] },
    });

    expect(uploaded.status).toBe(201);
    expect(res.status).toBe(201);
    expect(DisputeMessage.parse(await res.json())).toMatchObject({
      author_role: 'admin',
      images: [{ key: image_key }],
    });
    const unknown = await upload(
      '/api/v1/admin/disputes/12121212-1212-4121-8121-121212121212/images',
      image('a.png'),
    );
    expect(unknown.status).toBe(404);
  });

  it('is consumed by TransactionsHttpAdapter upload + post', async () => {
    const txId = await reserveAsBuyer();
    await openDispute(txId);
    const adapter = new TransactionsHttpAdapter(createHttp({ baseUrl: BASE }));

    const { image_key } = await adapter.uploadDisputeImage(txId, image('captura.gif', 'image/gif'));
    const posted = await adapter.postDisputeMessage(txId, { body: '', image_keys: [image_key] });
    const unsupported = await adapter
      .uploadDisputeImage(txId, image('x.txt', 'text/plain'))
      .catch((error: unknown) => error);

    expect(posted.images[0]?.key).toBe(image_key);
    expect(unsupported).toBeInstanceOf(ApiError);
    expect(unsupported).toMatchObject({ status: 415 });
  });
});

describe('MSW disputes through TransactionsHttpAdapter', () => {
  it('parses thread, my disputes and admin list with the adapter', async () => {
    const txId = await reserveAsBuyer();
    await openDispute(txId);
    const adapter = new TransactionsHttpAdapter(createHttp({ baseUrl: BASE }));

    const posted = await adapter.postDisputeMessage(txId, { body: 'Te escribo como vendedor' });
    const thread = await adapter.getDisputeThread(txId);
    const mine = await adapter.listMyDisputes();
    const admin = await adapter.listAdminDisputes({ status: 'open' });
    const adminThread = await adapter.getAdminDispute(thread.dispute_id);

    expect(posted.author_role).toBe('seller');
    expect(thread.messages).toHaveLength(1);
    expect(mine.items[0]?.transaction_id).toBe(txId);
    expect(admin.items.map((item) => item.transaction_id)).toContain(txId);
    expect(adminThread.viewer_role).toBe('admin');
  });

  it('surfaces 404 without dispute and 409 on double opening as API errors', async () => {
    const txId = await reserveAsBuyer();
    const adapter = new TransactionsHttpAdapter(createHttp({ baseUrl: BASE }));

    const notFound = await adapter.getDisputeThread(txId).catch((error: unknown) => error);
    await adapter.openDispute(txId, { reason: REASON });
    const conflict = await adapter
      .openDispute(txId, { reason: REASON })
      .catch((error: unknown) => error);

    expect(notFound).toBeInstanceOf(NotFoundError);
    expect(conflict).toBeInstanceOf(ApiError);
    expect(conflict).toMatchObject({
      status: 409,
      detail: { detail: 'Cannot open dispute: current status is IN_DISPUTE' },
    });
  });
});
