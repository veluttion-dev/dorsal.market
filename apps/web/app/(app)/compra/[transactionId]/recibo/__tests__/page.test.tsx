import type { BuyerTransactionDetail } from '@dorsal/schemas';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import PurchaseReceiptPage from '../page';

const TX_ID = '11111111-1111-4111-8111-111111111111';

const mocks = vi.hoisted(() => ({
  buyer: {} as unknown,
  requested: [] as string[],
}));

vi.mock('react', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react')>();
  return {
    ...actual,
    use: () => ({ transactionId: '11111111-1111-4111-8111-111111111111' }),
  };
});

vi.mock('@/features/transactions/hooks/use-buyer-transaction', () => ({
  useBuyerTransaction: (id: string) => {
    mocks.requested.push(id);
    return mocks.buyer;
  },
}));

function makeTx(overrides: Partial<BuyerTransactionDetail> = {}): BuyerTransactionDetail {
  return {
    transaction_id: TX_ID,
    status: 'RELEASED_TO_SELLER',
    lifecycle_state: 'COMPLETED',
    transfer_proof_url: null,
    seller_contact: {
      seller_id: '33333333-3333-4333-8333-333333333333',
      full_name: 'Javier Gómez',
      phone_number: '612345678',
      whatsapp_number: null,
      email: 'javier@example.com',
    },
    order_summary: {
      dorsal_id: '55555555-5555-4555-8555-555555555555',
      race_name: 'Maratón de Valencia',
      bib_number: '18234',
      amount_eur: 45,
    },
    buyer_data_checklist: [],
    timeline: [
      { key: 'payment_held', label: 'Pago retenido', completed_at: '2026-11-01T10:00:00Z' },
      { key: 'proof_submitted', label: 'Prueba del vendedor enviada', completed_at: null },
      { type: 'funds_released', at: '2026-11-05T18:30:00Z' },
    ],
    seller_deadline_at: '2026-11-03T10:00:00Z',
    buyer_deadline_at: null,
    ...overrides,
  };
}

function renderPage() {
  return render(<PurchaseReceiptPage params={Promise.resolve({ transactionId: TX_ID })} />);
}

describe('PurchaseReceiptPage', () => {
  beforeEach(() => {
    mocks.requested = [];
    mocks.buyer = { data: undefined, isError: false };
  });

  it('loads the buyer transaction of the route', () => {
    renderPage();

    expect(mocks.requested).toContain(TX_ID);
    expect(screen.getByText('Cargando recibo...')).toBeVisible();
    expect(screen.queryByRole('button', { name: /Imprimir recibo/ })).not.toBeInTheDocument();
  });

  it('shows an error when the receipt cannot be loaded', () => {
    mocks.buyer = { data: undefined, isError: true };

    renderPage();

    expect(screen.getByRole('alert')).toHaveTextContent(
      'No se pudo cargar el recibo de esta compra.',
    );
  });

  it('shows race, bib, amount, status, seller and dated events', () => {
    mocks.buyer = { data: makeTx(), isError: false };

    renderPage();

    expect(screen.getByRole('heading', { name: 'Recibo de compra' })).toBeVisible();
    expect(screen.getByText(`Operación ${TX_ID}`)).toBeVisible();
    const order = within(screen.getByRole('region', { name: 'Compra' }));
    expect(order.getByText('Maratón de Valencia')).toBeVisible();
    expect(order.getByText('18234')).toBeVisible();
    expect(order.getByText('Fondos liberados')).toBeVisible();
    expect(order.getByText(/45/)).toBeVisible();
    const seller = within(screen.getByRole('region', { name: 'Vendedor' }));
    expect(seller.getByText('Javier Gómez')).toBeVisible();
    expect(seller.getByText('javier@example.com')).toBeVisible();
    const dates = within(screen.getByRole('region', { name: 'Fechas' }));
    expect(dates.getByText('Pago retenido')).toBeVisible();
    expect(dates.getByText('Fondos liberados')).toBeVisible();
    expect(dates.getByText('Plazo del vendedor')).toBeVisible();
    expect(dates.queryByText('Prueba del vendedor enviada')).not.toBeInTheDocument();
    expect(dates.queryByText('Plazo para confirmar')).not.toBeInTheDocument();
  });

  it('uses fallbacks for missing race, bib, seller name and dates', () => {
    mocks.buyer = {
      data: makeTx({
        order_summary: {
          dorsal_id: '55555555-5555-4555-8555-555555555555',
          race_name: null,
          bib_number: null,
          amount_eur: 30,
        },
        seller_contact: {
          seller_id: '33333333-3333-4333-8333-333333333333',
          full_name: null,
          phone_number: null,
          whatsapp_number: null,
          email: null,
        },
        timeline: [],
        seller_deadline_at: null,
      }),
      isError: false,
    };

    renderPage();

    expect(screen.getByText('Carrera sin nombre')).toBeVisible();
    expect(screen.getByText('Sin número asignado')).toBeVisible();
    expect(screen.getByText('No disponible')).toBeVisible();
    expect(screen.queryByText('Correo')).not.toBeInTheDocument();
    expect(screen.getByText('Sin fechas registradas todavía')).toBeVisible();
  });

  it('prints the receipt', async () => {
    mocks.buyer = { data: makeTx(), isError: false };
    const print = vi.spyOn(window, 'print').mockImplementation(() => undefined);
    const user = userEvent.setup();

    renderPage();
    await user.click(screen.getByRole('button', { name: /Imprimir recibo/ }));

    expect(print).toHaveBeenCalledTimes(1);
    print.mockRestore();
  });

  it('links back to my purchases and to the tracking', () => {
    mocks.buyer = { data: makeTx(), isError: false };

    renderPage();

    expect(screen.getByRole('link', { name: 'Volver a mis compras' })).toHaveAttribute(
      'href',
      '/perfil/historial',
    );
    expect(screen.getByRole('link', { name: 'Ver seguimiento' })).toHaveAttribute(
      'href',
      `/compra/${TX_ID}`,
    );
  });
});
