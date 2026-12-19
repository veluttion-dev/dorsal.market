import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { ReviewsHttpAdapter } from '../adapters/reviews-http';
import type { HttpClient, HttpRequest } from '../http';
import { createHttp } from '../http';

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

const SELLER_ID = '33333333-3333-4333-8333-333333333333';

// Forma real de `ReviewSchema` del back.
const backendReview = {
  id: '7a1c2e4f-3b5d-4e6f-8a9b-0c1d2e3f4a5b',
  transaction_id: '11111111-1111-4111-8111-111111111111',
  reviewer_id: '22222222-2222-4222-8222-222222222222',
  reviewee_id: SELLER_ID,
  reviewer_role: 'buyer',
  rating: 5,
  comment: 'Todo perfecto',
  created_at: '2026-12-04T10:15:30.123456',
};

describe('ReviewsHttpAdapter.listForUser', () => {
  it('requests the first page of 100 with the session token and unwraps items', async () => {
    const get = vi.fn(async (_path: string, _opts?: HttpRequest) => ({
      items: [backendReview],
      total: 1,
      page: 1,
      page_size: 100,
      total_pages: 1,
    }));
    const adapter = new ReviewsHttpAdapter(createHttpStub({ get }));

    const reviews = await adapter.listForUser(SELLER_ID);

    expect(get).toHaveBeenCalledWith(`api/v1/users/${SELLER_ID}/reviews`, {
      query: { page: 1, page_size: 100 },
    });
    expect(reviews).toHaveLength(1);
    expect(reviews[0]?.id).toBe(backendReview.id);
    expect(reviews[0]?.reviewer_role).toBe('buyer');
  });

  it('returns an empty list for an empty page', async () => {
    const get = vi.fn(async () => ({
      items: [],
      total: 0,
      page: 1,
      page_size: 100,
      total_pages: 0,
    }));
    const adapter = new ReviewsHttpAdapter(createHttpStub({ get }));

    await expect(adapter.listForUser(SELLER_ID)).resolves.toEqual([]);
  });

  it('keeps the backend order of items', async () => {
    const older = {
      ...backendReview,
      id: '8b2d3f5a-4c6e-4f7a-9b0c-1d2e3f4a5b6c',
      created_at: '2026-11-01T09:00:00Z',
    };
    const get = vi.fn(async () => ({
      items: [backendReview, older],
      total: 2,
      page: 1,
      page_size: 100,
      total_pages: 1,
    }));
    const adapter = new ReviewsHttpAdapter(createHttpStub({ get }));

    const reviews = await adapter.listForUser(SELLER_ID);

    expect(reviews.map((r) => r.id)).toEqual([backendReview.id, older.id]);
  });

  it('rejects the old bare-array response', async () => {
    const get = vi.fn(async () => [backendReview]);
    const adapter = new ReviewsHttpAdapter(createHttpStub({ get }));

    await expect(adapter.listForUser(SELLER_ID)).rejects.toThrow();
  });
});

describe('ReviewsHttpAdapter.create', () => {
  it('posts the validated input and parses the created review', async () => {
    const post = vi.fn(async () => ({ ...backendReview, comment: null }));
    const adapter = new ReviewsHttpAdapter(createHttpStub({ post }));

    const review = await adapter.create({
      transaction_id: backendReview.transaction_id,
      rating: 5,
    });

    expect(post).toHaveBeenCalledWith('api/v1/reviews', {
      body: { transaction_id: backendReview.transaction_id, rating: 5 },
    });
    expect(review.comment).toBeNull();
  });
});

describe('ReviewsHttpAdapter over the real HttpClient', () => {
  const fetchMock = vi.fn();
  beforeAll(() => {
    vi.stubGlobal('fetch', fetchMock);
  });
  afterEach(() => {
    fetchMock.mockReset();
  });

  it('sends page=1&page_size=100 with the session token, so the owner gets their private comments', async () => {
    fetchMock.mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          items: [backendReview],
          total: 1,
          page: 1,
          page_size: 100,
          total_pages: 1,
        }),
        { status: 200, headers: { 'content-type': 'application/json' } },
      ),
    );
    const http = createHttp({ baseUrl: 'http://api.test', getAuthToken: () => 'jwt-token' });
    const adapter = new ReviewsHttpAdapter(http);

    const reviews = await adapter.listForUser(SELLER_ID);

    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    const parsedUrl = new URL(url);
    expect(parsedUrl.pathname).toBe(`/api/v1/users/${SELLER_ID}/reviews`);
    expect(parsedUrl.searchParams.get('page')).toBe('1');
    expect(parsedUrl.searchParams.get('page_size')).toBe('100');
    expect(new Headers(init.headers).get('Authorization')).toBe('Bearer jwt-token');
    expect(reviews).toHaveLength(1);
  });

  it('still sends the token when creating a review', async () => {
    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify(backendReview), {
        status: 201,
        headers: { 'content-type': 'application/json' },
      }),
    );
    const http = createHttp({ baseUrl: 'http://api.test', getAuthToken: () => 'jwt-token' });

    await new ReviewsHttpAdapter(http).create({
      transaction_id: backendReview.transaction_id,
      rating: 5,
      comment: 'Todo perfecto',
    });

    const init = fetchMock.mock.calls[0]?.[1] as RequestInit;
    expect(new Headers(init.headers).get('Authorization')).toBe('Bearer jwt-token');
  });
});
