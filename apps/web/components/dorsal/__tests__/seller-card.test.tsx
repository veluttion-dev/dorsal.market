import { NotFoundError } from '@dorsal/api-client';
import type { PublicUserProfile } from '@dorsal/schemas';
import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { SellerCard } from '../seller-card';
import { SellerSection } from '../seller-section';

const mocks = vi.hoisted(() => ({
  getPublicProfile: vi.fn(),
}));

vi.mock('@/lib/api', () => ({
  getServerApi: async () => ({ users: { getPublicProfile: mocks.getPublicProfile } }),
}));

const SELLER_ID = '22222222-2222-4222-8222-222222222222';

function makeProfile(overrides: Partial<PublicUserProfile> = {}): PublicUserProfile {
  return {
    id: SELLER_ID,
    full_name: 'Lucia Martin',
    avg_rating_seller: 4.75,
    avg_rating_buyer: null,
    total_sales: 12,
    total_purchases: 3,
    profile_complete: true,
    ...overrides,
  };
}

/** SellerSection returns an async SellerCard element: resolve it as the RSC runtime would. */
async function renderSection(props: { sellerId: string; sellerName: string | null }) {
  const element = await SellerSection(props);
  if (!element) throw new Error('Expected SellerSection to render a SellerCard');
  expect(element.type).toBe(SellerCard);
  return render(await SellerCard(element.props));
}

function sellerName() {
  return document.querySelector('p.font-semibold')?.textContent;
}

describe('SellerCard', () => {
  it('shows the public profile name, rating and sales', async () => {
    render(await SellerCard({ seller: makeProfile(), fallbackName: 'Lucia M.' }));

    expect(sellerName()).toBe('Lucia Martin');
    expect(screen.getByText('L')).toBeInTheDocument();
    expect(screen.getByText(/4,8\s*·\s*12 ventas/)).toBeInTheDocument();
    expect(screen.getByRole('img', { name: '4,8 de 5 medallas' })).toBeInTheDocument();
  });

  it('says there are no ratings yet when the seller has none', async () => {
    render(
      await SellerCard({
        seller: makeProfile({ avg_rating_seller: null, total_sales: 0 }),
        fallbackName: null,
      }),
    );

    expect(screen.getByText(/Sin valoraciones todavía\s*·\s*0 ventas/)).toBeInTheDocument();
  });

  it('falls back to seller_name when the public profile has no full name', async () => {
    render(
      await SellerCard({
        seller: makeProfile({ full_name: null }),
        fallbackName: 'Javier Ruiz',
      }),
    );

    expect(sellerName()).toBe('Javier Ruiz');
    expect(screen.getByText('J')).toBeInTheDocument();
    expect(screen.getByText(/12 ventas/)).toBeInTheDocument();
  });

  it('falls back to seller_name without public profile and hides the stats', async () => {
    render(await SellerCard({ seller: null, fallbackName: 'javier ruiz' }));

    expect(sellerName()).toBe('javier ruiz');
    expect(screen.getByText('J')).toBeInTheDocument();
    expect(screen.queryByText(/ventas/)).not.toBeInTheDocument();
  });

  it('shows the generic «Vendedor» label when neither profile nor seller_name exist', async () => {
    render(await SellerCard({ seller: null, fallbackName: null }));

    expect(sellerName()).toBe('Vendedor');
    expect(screen.getByText('V')).toBeInTheDocument();
    expect(screen.queryByText(/ventas/)).not.toBeInTheDocument();
  });
});

describe('SellerSection', () => {
  beforeEach(() => {
    mocks.getPublicProfile.mockReset();
  });

  it('renders the public profile of the seller', async () => {
    mocks.getPublicProfile.mockResolvedValueOnce(makeProfile());

    await renderSection({ sellerId: SELLER_ID, sellerName: 'Lucia M.' });

    expect(mocks.getPublicProfile).toHaveBeenCalledWith(SELLER_ID);
    expect(sellerName()).toBe('Lucia Martin');
    expect(screen.getByText(/12 ventas/)).toBeInTheDocument();
  });

  it('falls back to seller_name when the public profile is missing (404)', async () => {
    mocks.getPublicProfile.mockRejectedValueOnce(new NotFoundError());

    await renderSection({ sellerId: SELLER_ID, sellerName: 'Lucia Martin' });

    expect(sellerName()).toBe('Lucia Martin');
    expect(screen.queryByText(/ventas/)).not.toBeInTheDocument();
  });

  it('renders nothing when neither public profile nor seller_name exist', async () => {
    mocks.getPublicProfile.mockRejectedValueOnce(new Error('HTTP 500'));

    const element = await SellerSection({ sellerId: SELLER_ID, sellerName: null });

    expect(element).toBeNull();
  });
});
