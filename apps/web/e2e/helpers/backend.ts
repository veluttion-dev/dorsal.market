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

interface PublishDorsalInput {
  raceName: string;
  bibNumber: string;
  priceAmount: string;
  contactEmail: string;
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

export async function publishDorsal(
  request: APIRequestContext,
  sellerToken: string,
  input: PublishDorsalInput,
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

  const dorsalPath = '/api/v1/dorsals';
  const dorsalRes = await request.post(`${BACKEND_API_URL}${dorsalPath}`, {
    headers: bearer(sellerToken),
    data: {
      photo_url,
      publish: true,
      race_name: input.raceName,
      bib_number: input.bibNumber,
      race_date: '2027-06-13',
      location: 'Madrid',
      distance: '10k',
      price_amount: input.priceAmount,
      included_items: { chip: true, shirt: false, bag: false, medal: true, refreshments: false },
      contact: { email: input.contactEmail },
    },
  });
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
