import { render, screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { RatingsPanel } from '../ratings-panel.client';

const mocks = vi.hoisted(() => ({
  profile: undefined as unknown,
  reviews: [] as unknown[],
}));

vi.mock('@/features/users/hooks/use-me', () => ({
  useMe: () => ({ data: { id: 'me' }, isLoading: false }),
}));
vi.mock('@/features/users/hooks/use-public-profile', () => ({
  usePublicProfile: () => ({ data: mocks.profile, isLoading: false }),
}));
vi.mock('@/features/users/hooks/use-user-reviews', () => ({
  useUserReviews: () => ({ data: mocks.reviews, isError: false, isPending: false }),
}));

describe('RatingsPanel', () => {
  beforeEach(() => {
    mocks.profile = {
      avg_rating_seller: 4.5,
      avg_rating_buyer: null,
      total_sales: 8,
      total_purchases: 0,
    };
    mocks.reviews = [];
  });

  it('shows the average as seller and as buyer', () => {
    render(<RatingsPanel />);

    const seller = screen.getByRole('heading', { name: 'Como vendedor' }).closest('section');
    expect(within(seller as HTMLElement).getByText('4,5')).toBeVisible();
    expect(within(seller as HTMLElement).getByText('8 ventas')).toBeVisible();
    const buyer = screen.getByRole('heading', { name: 'Como comprador' }).closest('section');
    expect(within(buyer as HTMLElement).getByText('Sin valoraciones todavía')).toBeVisible();
  });

  it('lists the comments received and says they are public', () => {
    mocks.reviews = [
      {
        id: '1',
        transaction_id: 't1',
        reviewer_id: 'x',
        reviewee_id: 'me',
        rating: 5,
        comment: 'Muy rápido con el cambio',
        created_at: '2026-12-01T10:00:00Z',
      },
      {
        id: '2',
        transaction_id: 't2',
        reviewer_id: 'y',
        reviewee_id: 'me',
        rating: 3,
        comment: null,
        created_at: '2026-11-01T10:00:00Z',
      },
    ];
    render(<RatingsPanel />);

    expect(screen.getByText('Muy rápido con el cambio')).toBeVisible();
    expect(screen.getByText('Sin comentario')).toBeVisible();
    expect(screen.getByText(/son públicos/i)).toBeVisible();
  });

  it('explains how ratings arrive when there are none', () => {
    render(<RatingsPanel />);

    expect(screen.getByText(/todavía nadie te ha valorado/i)).toBeVisible();
  });
});
