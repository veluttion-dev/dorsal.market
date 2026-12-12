import { createHash, createHmac, randomUUID } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { type APIRequestContext, type APIResponse, type Page, expect } from '@playwright/test';

export const BACKEND_API_URL = (process.env.BACKEND_API_URL ?? 'http://localhost:8000').replace(
  /\/$/,
  '',
);
export const REAL_API_MODULES = 'dorsals,users,transactions,reviews';
export const PHOTO_FIXTURE = path.join(__dirname, '../fixtures/dorsal.jpg');

const REVIEWS_PAGE_KEYS = ['items', 'page', 'page_size', 'total', 'total_pages'];

export interface BackendUser {
  id: string;
  email: string;
  first_name: string | null;
  last_name: string | null;
  profile_complete: boolean;
}

export interface ReviewsPage {
  items: Array<{
    id: string;
    transaction_id: string;
    reviewer_id: string;
    reviewee_id: string;
    rating: number;
    comment: string | null;
  }>;
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}

// Secreto con el que la API de los e2e verifica `/webhooks/stripe` (`STRIPE_WEBHOOK_SECRET` del back).
export const STRIPE_WEBHOOK_SECRET = process.env.E2E_STRIPE_WEBHOOK_SECRET ?? '';
// Misma ubicación que el selector Provincia → Ciudad del alta: `"Ciudad, Provincia"`.
export const E2E_LOCATION = 'Madrid, Madrid';

const FUTURE_RACE_DAYS = 120;
const BIB_NUMBER_DIGITS = 8;
const FAKE_PAYMENT_ID_HEX_LENGTH = 24;

interface PublishDorsalInput {
  raceName: string;
  bibNumber?: string;
  priceAmount: string;
  contactEmail: string;
}

export interface DisputeThreadResponse {
  dispute_id: string;
  transaction_id: string;
  status: string;
  resolution_notes: string | null;
  can_post: boolean;
  messages: Array<{ id: string; author_role: string; body: string }>;
}

export interface NotificationItem {
  id: string;
  type: string;
  title: string;
  body: string;
  href: string;
}

export function bearer(token: string): Record<string, string> {
  return { Authorization: `Bearer ${token}` };
}

async function expectStatus(
  res: APIResponse,
  method: string,
  apiPath: string,
  expected: number,
): Promise<void> {
  expect(res.status(), `${method} ${apiPath}: ${await res.text()}`).toBe(expected);
}

export async function getMe(request: APIRequestContext, token: string): Promise<BackendUser> {
  const apiPath = '/api/v1/me';
  const res = await request.get(`${BACKEND_API_URL}${apiPath}`, { headers: bearer(token) });
  await expectStatus(res, 'GET', apiPath, 200);
  return (await res.json()) as BackendUser;
}

export async function ensureProfileComplete(
  request: APIRequestContext,
  token: string,
  user: BackendUser,
): Promise<BackendUser> {
  if (user.profile_complete) {
    return user;
  }
  const apiPath = '/api/v1/me';
  const res = await request.patch(`${BACKEND_API_URL}${apiPath}`, {
    headers: bearer(token),
    data: {
      first_name: user.first_name ?? 'Local',
      last_name: user.last_name ?? 'Buyer',
      dni: '00000002W',
      gender: 'prefer_not_to_say',
      age: 30,
    },
  });
  await expectStatus(res, 'PATCH', apiPath, 200);
  const updated = (await res.json()) as BackendUser;
  expect(updated.profile_complete, `PATCH ${apiPath}: profile_complete`).toBe(true);
  return updated;
}

/**
 * Fecha ISO `YYYY-MM-DD` en hora local dentro de `days` días (negativo: en el pasado), igual
 * que `todayIsoDate()` del alta.
 */
export function isoDateFromToday(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() + days);
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

/** Número de dorsal solo con cifras y distinto en cada ejecución. */
export function uniqueBibNumber(): string {
  return String(Date.now()).slice(-BIB_NUMBER_DIGITS);
}

export async function uploadDorsalPhoto(
  request: APIRequestContext,
  sellerToken: string,
): Promise<string> {
  const photoPath = '/api/v1/dorsals/photos';
  const photoRes = await request.post(`${BACKEND_API_URL}${photoPath}`, {
    headers: bearer(sellerToken),
    multipart: {
      file: { name: 'dorsal.jpg', mimeType: 'image/jpeg', buffer: await readFile(PHOTO_FIXTURE) },
    },
  });
  await expectStatus(photoRes, 'POST', photoPath, 201);
  const { photo_url } = (await photoRes.json()) as { photo_url: string };
  return photo_url;
}

/** Cuerpo de `POST /api/v1/dorsals` válido; `overrides` permite probar las validaciones 422. */
export function publishDorsalBody(
  photoUrl: string,
  input: PublishDorsalInput,
  overrides: Record<string, unknown> = {},
): Record<string, unknown> {
  return {
    photo_url: photoUrl,
    publish: true,
    race_name: input.raceName,
    bib_number: input.bibNumber ?? uniqueBibNumber(),
    race_date: isoDateFromToday(FUTURE_RACE_DAYS),
    location: E2E_LOCATION,
    distance: '10k',
    price_amount: input.priceAmount,
    included_items: { chip: true, shirt: false, bag: false, medal: true, refreshments: false },
    contact: { email: input.contactEmail },
    ...overrides,
  };
}

export async function postDorsal(
  request: APIRequestContext,
  sellerToken: string,
  body: Record<string, unknown>,
): Promise<APIResponse> {
  return request.post(`${BACKEND_API_URL}/api/v1/dorsals`, {
    headers: bearer(sellerToken),
    data: body,
  });
}

export async function publishDorsal(
  request: APIRequestContext,
  sellerToken: string,
  input: PublishDorsalInput,
): Promise<string> {
  const photoUrl = await uploadDorsalPhoto(request, sellerToken);
  const dorsalPath = '/api/v1/dorsals';
  const dorsalRes = await postDorsal(request, sellerToken, publishDorsalBody(photoUrl, input));
  await expectStatus(dorsalRes, 'POST', dorsalPath, 201);
  const { dorsal_id } = (await dorsalRes.json()) as { dorsal_id: string };
  return dorsal_id;
}

export async function getTransactionStatus(
  request: APIRequestContext,
  token: string,
  role: 'buyer' | 'seller',
  transactionId: string,
): Promise<string> {
  const apiPath = `/api/v1/transactions/${role}/${transactionId}`;
  const res = await request.get(`${BACKEND_API_URL}${apiPath}`, { headers: bearer(token) });
  await expectStatus(res, 'GET', apiPath, 200);
  const { status } = (await res.json()) as { status: string };
  return status;
}

/**
 * Id del PaymentIntent que crea la pasarela falsa del back (`PAYMENT_GATEWAY=fake`) para una
 * transacción: `pi_fake_` + sha256 de la clave de idempotencia `pi-<transaction_id>`.
 */
export function fakePaymentIntentId(transactionId: string): string {
  const digest = createHash('sha256').update(`pi-${transactionId}`).digest('hex');
  return `pi_fake_${digest.slice(0, FAKE_PAYMENT_ID_HEX_LENGTH)}`;
}

/**
 * Envía a la API un `payment_intent.succeeded` firmado como Stripe (`t=…,v1=HMAC-SHA256`) para
 * el PaymentIntent falso de la transacción: es lo que haría `stripe listen` con un pago real.
 */
export async function sendFakePaymentSucceeded(
  request: APIRequestContext,
  transactionId: string,
): Promise<void> {
  expect(STRIPE_WEBHOOK_SECRET, 'Exporta E2E_STRIPE_WEBHOOK_SECRET').not.toBe('');
  const suffix = randomUUID().replace(/-/g, '');
  const payload = JSON.stringify({
    id: `evt_e2e_${suffix}`,
    object: 'event',
    type: 'payment_intent.succeeded',
    api_version: '2026-04-22.dahlia',
    data: {
      object: {
        id: fakePaymentIntentId(transactionId),
        object: 'payment_intent',
        latest_charge: `ch_e2e_${suffix}`,
      },
    },
  });
  const timestamp = Math.floor(Date.now() / 1000);
  const signature = createHmac('sha256', STRIPE_WEBHOOK_SECRET)
    .update(`${timestamp}.${payload}`)
    .digest('hex');
  const apiPath = '/webhooks/stripe';
  const res = await request.post(`${BACKEND_API_URL}${apiPath}`, {
    headers: {
      'Content-Type': 'application/json',
      'Stripe-Signature': `t=${timestamp},v1=${signature}`,
    },
    data: payload,
  });
  await expectStatus(res, 'POST', apiPath, 200);
}

export async function reserveDorsal(
  request: APIRequestContext,
  buyerToken: string,
  dorsalId: string,
): Promise<string> {
  const apiPath = '/api/v1/transactions';
  const res = await request.post(`${BACKEND_API_URL}${apiPath}`, {
    headers: bearer(buyerToken),
    data: { dorsal_id: dorsalId },
  });
  await expectStatus(res, 'POST', apiPath, 201);
  const { transaction_id } = (await res.json()) as { transaction_id: string };
  return transaction_id;
}

export async function markTransferInProgress(
  request: APIRequestContext,
  sellerToken: string,
  transactionId: string,
): Promise<void> {
  const apiPath = `/api/v1/transactions/${transactionId}/transfer-in-progress`;
  const res = await request.post(`${BACKEND_API_URL}${apiPath}`, { headers: bearer(sellerToken) });
  await expectStatus(res, 'POST', apiPath, 200);
}

export async function uploadTransferProof(
  request: APIRequestContext,
  sellerToken: string,
  transactionId: string,
): Promise<void> {
  const apiPath = `/api/v1/transactions/${transactionId}/upload-proof`;
  const res = await request.post(`${BACKEND_API_URL}${apiPath}`, {
    headers: { ...bearer(sellerToken), 'Idempotency-Key': randomUUID() },
    multipart: {
      file: { name: 'prueba.jpg', mimeType: 'image/jpeg', buffer: await readFile(PHOTO_FIXTURE) },
    },
  });
  await expectStatus(res, 'POST', apiPath, 200);
}

export async function openDispute(
  request: APIRequestContext,
  buyerToken: string,
  transactionId: string,
  reason: string,
): Promise<string> {
  const apiPath = `/api/v1/transactions/${transactionId}/dispute`;
  const res = await request.post(`${BACKEND_API_URL}${apiPath}`, {
    headers: bearer(buyerToken),
    data: { reason },
  });
  await expectStatus(res, 'POST', apiPath, 201);
  const { id } = (await res.json()) as { id: string };
  return id;
}

export async function getDisputeThread(
  request: APIRequestContext,
  token: string,
  transactionId: string,
): Promise<DisputeThreadResponse> {
  const apiPath = `/api/v1/transactions/${transactionId}/dispute`;
  const res = await request.get(`${BACKEND_API_URL}${apiPath}`, { headers: bearer(token) });
  await expectStatus(res, 'GET', apiPath, 200);
  return (await res.json()) as DisputeThreadResponse;
}

export async function getNotifications(
  request: APIRequestContext,
  token: string,
): Promise<NotificationItem[]> {
  const apiPath = '/api/v1/me/notifications?limit=100';
  const res = await request.get(`${BACKEND_API_URL}${apiPath}`, { headers: bearer(token) });
  await expectStatus(res, 'GET', apiPath, 200);
  const { items } = (await res.json()) as { items: NotificationItem[] };
  return items;
}

/**
 * Lleva una compra hasta `TRANSFER_SUBMITTED` solo por API (reserva, pago firmado, cambio
 * iniciado y prueba) y devuelve la transacción.
 */
export async function purchaseUntilTransferSubmitted(
  request: APIRequestContext,
  tokens: { buyer: string; seller: string },
  dorsalId: string,
): Promise<string> {
  const transactionId = await reserveDorsal(request, tokens.buyer, dorsalId);
  await sendFakePaymentSucceeded(request, transactionId);
  await expect
    .poll(() => getTransactionStatus(request, tokens.buyer, 'buyer', transactionId))
    .toBe('PAYMENT_RECEIVED');
  await markTransferInProgress(request, tokens.seller, transactionId);
  await uploadTransferProof(request, tokens.seller, transactionId);
  await expect
    .poll(() => getTransactionStatus(request, tokens.seller, 'seller', transactionId))
    .toBe('TRANSFER_SUBMITTED');
  return transactionId;
}

export async function getReviewsPage(
  request: APIRequestContext,
  userId: string,
): Promise<ReviewsPage> {
  const apiPath = `/api/v1/users/${userId}/reviews?page=1&page_size=100`;
  const res = await request.get(`${BACKEND_API_URL}${apiPath}`);
  await expectStatus(res, 'GET', apiPath, 200);
  const body = (await res.json()) as ReviewsPage;
  expect(Object.keys(body).sort(), `GET ${apiPath}: claves de la pagina`).toEqual(
    REVIEWS_PAGE_KEYS,
  );
  return body;
}

export function trackClientErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error' && /ZodError/i.test(message.text())) {
      errors.push(message.text());
    }
  });
  return errors;
}
