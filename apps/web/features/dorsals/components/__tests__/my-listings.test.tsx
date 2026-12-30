import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { MyListings } from '../my-listings.client';

const mocks = vi.hoisted(() => ({ useMyListings: vi.fn() }));

vi.mock('@/features/dorsals/hooks/use-my-listings', () => ({
  useMyListings: mocks.useMyListings,
}));

const listing = (over: Record<string, unknown>) => ({
  id: '00000000-0000-4000-8000-000000000001',
  race_name: 'Media de Salamanca',
  race_date: '2999-03-15',
  location: 'Salamanca',
  distance: '21k',
  price_amount: 20,
  photo_url: 'https://example.com/a.jpg',
  status: 'published',
  transaction_id: null,
  transaction_status: null,
  ...over,
});

// Retirar el anuncio tiene sus propios tests.
vi.mock('../withdraw-listing.client', () => ({ WithdrawListing: () => null }));

describe('MyListings', () => {
  beforeEach(() => mocks.useMyListings.mockReset());

  it('puts first the sales that need an action and links each one to its operation', () => {
    mocks.useMyListings.mockReturnValue({
      data: {
        items: [
          listing({}),
          listing({
            id: '00000000-0000-4000-8000-000000000002',
            status: 'reserved',
            transaction_id: 'tx-1',
            transaction_status: 'PAYMENT_RECEIVED',
          }),
        ],
      },
    });

    render(<MyListings />);

    const [first, second] = screen.getAllByRole('listitem');
    expect(first).toHaveTextContent('Te toca aceptar la venta');
    expect(second).toHaveTextContent('A la venta');
    expect(screen.getByRole('link', { name: 'Ver la venta' })).toHaveAttribute(
      'href',
      '/compra/tx-1',
    );
    expect(screen.getByRole('link', { name: 'Ver anuncio' })).toHaveAttribute(
      'href',
      '/dorsales/00000000-0000-4000-8000-000000000001',
    );
  });

  it('does not link an unpaid reservation or a draft', () => {
    mocks.useMyListings.mockReturnValue({
      data: {
        items: [
          listing({ transaction_id: 'tx-2', transaction_status: 'PENDING_PAYMENT' }),
          listing({ id: '00000000-0000-4000-8000-000000000003', status: 'draft' }),
        ],
      },
    });

    render(<MyListings />);

    expect(screen.getByText('Reservado, pago en curso')).toBeInTheDocument();
    // El borrador lleva etiqueta y se puede terminar; ninguno de los dos tiene ficha pública.
    expect(screen.getAllByText('Borrador')).toHaveLength(2);
    expect(screen.getAllByRole('link')).toHaveLength(1);
    expect(screen.getByRole('link', { name: 'Terminar' }).getAttribute('href')).toMatch(
      /^\/vender\?editar=/,
    );
  });

  it('invites to sell when there is nothing listed', () => {
    mocks.useMyListings.mockReturnValue({ data: { items: [] } });

    render(<MyListings />);

    expect(screen.getByRole('link', { name: 'Publicar dorsal' })).toHaveAttribute(
      'href',
      '/vender',
    );
  });
});
