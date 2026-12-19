import { describe, expect, it } from 'vitest';
import { CreateReviewInput, Review, ReviewPage } from '../review';

// Forma real de `ReviewSchema` del back (incluye `reviewer_role`, que el front descarta).
const backendReview = {
  id: '7a1c2e4f-3b5d-4e6f-8a9b-0c1d2e3f4a5b',
  transaction_id: '11111111-1111-4111-8111-111111111111',
  reviewer_id: '22222222-2222-4222-8222-222222222222',
  reviewee_id: '33333333-3333-4333-8333-333333333333',
  reviewer_role: 'buyer',
  rating: 5,
  comment: 'Todo perfecto, el cambio de titular llego en dos dias.',
  created_at: '2026-12-04T10:15:30.123456',
};

describe('Review', () => {
  it('parses the backend review and keeps who reviewed (buyer or seller)', () => {
    const parsed = Review.parse(backendReview);

    expect(parsed.rating).toBe(5);
    expect(parsed.reviewer_role).toBe('buyer');
  });

  it('accepts a review from an older back that does not send the role', () => {
    const { reviewer_role: _role, ...withoutRole } = backendReview;

    expect(Review.parse(withoutRole).reviewer_role).toBeUndefined();
  });

  it('accepts a review without comment', () => {
    expect(Review.parse({ ...backendReview, comment: null }).comment).toBeNull();
  });

  it.each([0, 6, 4.5])('rejects rating %s', (rating) => {
    expect(Review.safeParse({ ...backendReview, rating }).success).toBe(false);
  });
});

describe('ReviewPage', () => {
  it('parses a backend page of reviews', () => {
    const page = ReviewPage.parse({
      items: [
        backendReview,
        {
          ...backendReview,
          id: '8b2d3f5a-4c6e-4f7a-9b0c-1d2e3f4a5b6c',
          reviewer_role: 'seller',
          rating: 4,
          comment: null,
        },
      ],
      total: 2,
      page: 1,
      page_size: 100,
      total_pages: 1,
    });

    expect(page.items).toHaveLength(2);
    expect(page.items[1]?.rating).toBe(4);
  });

  it('accepts an empty page with total_pages 0', () => {
    const empty = { items: [], total: 0, page: 1, page_size: 100, total_pages: 0 };

    expect(ReviewPage.parse(empty)).toEqual(empty);
  });

  it('rejects a bare array (old contract)', () => {
    expect(ReviewPage.safeParse([backendReview]).success).toBe(false);
  });

  it.each([
    ['page', 0],
    ['page_size', 0],
    ['total', -1],
    ['total_pages', -1],
  ])('rejects invalid pagination %s=%s', (field, value) => {
    const page = { items: [], total: 0, page: 1, page_size: 100, total_pages: 0, [field]: value };

    expect(ReviewPage.safeParse(page).success).toBe(false);
  });

  it('rejects a page whose items are not reviews', () => {
    const page = { items: [{ id: 'x' }], total: 1, page: 1, page_size: 100, total_pages: 1 };

    expect(ReviewPage.safeParse(page).success).toBe(false);
  });
});

describe('CreateReviewInput', () => {
  it('rejects comments longer than 500 characters', () => {
    const input = {
      transaction_id: backendReview.transaction_id,
      rating: 5,
      comment: 'a'.repeat(501),
    };

    expect(CreateReviewInput.safeParse(input).success).toBe(false);
    expect(CreateReviewInput.safeParse({ ...input, comment: 'a'.repeat(500) }).success).toBe(true);
  });
});
