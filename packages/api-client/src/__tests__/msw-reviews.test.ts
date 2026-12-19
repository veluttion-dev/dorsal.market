import type { Review } from '@dorsal/schemas';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { ReviewsHttpAdapter } from '../adapters/reviews-http';
import { createHttp } from '../http';
import { mockStore, resetStore } from '../msw';
import { startMockServer } from '../msw/node';

const BASE = 'http://localhost:8000';
const server = startMockServer(['reviews']);

beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));
afterEach(() => resetStore());
afterAll(() => server.close());

const SELLER_ID = '33333333-3333-4333-8333-333333333333';
const OTHER_SELLER_ID = '44444444-4444-4444-8444-444444444444';

function seedReview(index: number, revieweeId = SELLER_ID): Review {
  const day = String(index + 1).padStart(2, '0');
  const review: Review = {
    id: `7a1c2e4f-3b5d-4e6f-8a9b-0c1d2e3f4a${String(index).padStart(2, '0')}`,
    transaction_id: `11111111-1111-4111-8111-1111111111${String(index).padStart(2, '0')}`,
    reviewer_id: '22222222-2222-4222-8222-222222222222',
    reviewee_id: revieweeId,
    rating: (index % 5) + 1,
    comment: index % 2 === 0 ? null : `Comentario ${index}`,
    created_at: `2026-11-${day}T10:00:00Z`,
  };
  mockStore.reviews.set(review.id, review);
  return review;
}

async function getPage(userId: string, query = '') {
  const res = await fetch(`${BASE}/api/v1/users/${userId}/reviews${query}`);
  expect(res.ok).toBe(true);
  return (await res.json()) as {
    items: Review[];
    total: number;
    page: number;
    page_size: number;
    total_pages: number;
  };
}

describe('MSW reviews handler (backend page shape)', () => {
  it('returns an empty page with total_pages 0', async () => {
    expect(await getPage(SELLER_ID)).toEqual({
      items: [],
      total: 0,
      page: 1,
      page_size: 20,
      total_pages: 0,
    });
  });

  it('orders by created_at descending and only returns the reviewee reviews', async () => {
    seedReview(0);
    seedReview(2);
    seedReview(1);
    seedReview(3, OTHER_SELLER_ID);

    const page = await getPage(SELLER_ID);

    expect(page.items.map((r) => r.created_at)).toEqual([
      '2026-11-03T10:00:00Z',
      '2026-11-02T10:00:00Z',
      '2026-11-01T10:00:00Z',
    ]);
    expect(page.total).toBe(3);
    expect(page.total_pages).toBe(1);
  });

  it('paginates with page and page_size', async () => {
    for (let i = 0; i < 5; i++) seedReview(i);

    const second = await getPage(SELLER_ID, '?page=2&page_size=2');
    const last = await getPage(SELLER_ID, '?page=3&page_size=2');
    const beyond = await getPage(SELLER_ID, '?page=4&page_size=2');

    expect(second).toMatchObject({ total: 5, page: 2, page_size: 2, total_pages: 3 });
    expect(second.items.map((r) => r.created_at)).toEqual([
      '2026-11-03T10:00:00Z',
      '2026-11-02T10:00:00Z',
    ]);
    expect(last.items).toHaveLength(1);
    expect(beyond.items).toEqual([]);
  });

  it('is unwrapped by ReviewsHttpAdapter.listForUser', async () => {
    const newest = seedReview(4);
    seedReview(0);
    seedReview(1, OTHER_SELLER_ID);
    const adapter = new ReviewsHttpAdapter(
      createHttp({ baseUrl: BASE, getUserId: () => SELLER_ID }),
    );

    const reviews = await adapter.listForUser(SELLER_ID);

    expect(reviews).toHaveLength(2);
    expect(reviews[0]).toEqual(newest);
  });

  it('keeps comments private: only the reviewed user reads them', async () => {
    seedReview(1);
    const anonymous = new ReviewsHttpAdapter(createHttp({ baseUrl: BASE }));
    const other = new ReviewsHttpAdapter(
      createHttp({ baseUrl: BASE, getUserId: () => OTHER_SELLER_ID }),
    );
    const owner = new ReviewsHttpAdapter(createHttp({ baseUrl: BASE, getUserId: () => SELLER_ID }));

    expect((await anonymous.listForUser(SELLER_ID))[0]).toMatchObject({ rating: 2, comment: null });
    expect((await other.listForUser(SELLER_ID))[0]?.comment).toBeNull();
    expect((await owner.listForUser(SELLER_ID))[0]?.comment).toBe('Comentario 1');
  });
});
