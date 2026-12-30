import type { TransactionListItem } from '@dorsal/schemas';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import HistoryPage from '../page';

const mocks = vi.hoisted(() => ({
  purchases: {} as unknown,
  sales: {} as unknown,
}));

vi.mock('@/features/transactions/hooks/use-my-purchases', () => ({
  useMyPurchases: () => mocks.purchases,
}));

vi.mock('@/features/transactions/hooks/use-my-sales', () => ({
  useMySales: () => mocks.sales,
}));

function item(overrides: Partial<TransactionListItem> = {}): TransactionListItem {
  return {
    transaction_id: '11111111-1111-4111-8111-111111111111',
    race_name: 'Maratón de Valencia',
    race_date: '2026-12-06',
    distance: '42k',
    location: 'Valencia, Valencia',
    payment_method: 'stripe',
    price: 45,
    technical_status: 'RELEASED_TO_SELLER',
    ui_status: 'COMPLETED',
    ui_status_label: 'Completada',
    ...overrides,
  };
}

describe('HistoryPage', () => {
  beforeEach(() => {
    mocks.purchases = { isLoading: false, isError: false, data: { items: [] } };
    mocks.sales = { isLoading: false, isError: false, data: { items: [] } };
  });

  it('shows loading state while purchases load', () => {
    mocks.purchases = { isLoading: true, isError: false, data: undefined };

    render(<HistoryPage />);

    expect(screen.getByText(/cargando historial/i)).toBeVisible();
  });

  it('shows an error instead of empty state when purchases fail', () => {
    mocks.purchases = { isLoading: false, isError: true, data: undefined };

    render(<HistoryPage />);

    expect(screen.getByRole('alert')).toHaveTextContent(/no se pudo cargar/i);
  });

  it('opens on purchases with a receipt link for each purchase', () => {
    mocks.purchases = {
      isLoading: false,
      isError: false,
      data: {
        items: [
          item(),
          item({
            transaction_id: '12121212-1212-4121-8121-121212121212',
            race_name: null,
            location: null,
          }),
        ],
      },
    };

    render(<HistoryPage />);

    expect(screen.getByRole('tab', { name: 'Compras', selected: true })).toBeVisible();
    expect(screen.getByText('Maratón de Valencia')).toBeVisible();
    expect(screen.getByText(/^Valencia, Valencia · 45/)).toBeVisible();
    expect(screen.getAllByText('Compra completada')).toHaveLength(2);
    expect(screen.getByText('Carrera sin nombre')).toBeVisible();
    expect(
      screen.getAllByRole('link', { name: 'Ver recibo' }).map((a) => a.getAttribute('href')),
    ).toEqual([
      '/compra/11111111-1111-4111-8111-111111111111/recibo',
      '/compra/12121212-1212-4121-8121-121212121212/recibo',
    ]);
    expect(screen.getByRole('link', { name: /Maratón de Valencia/ }).getAttribute('href')).toBe(
      '/compra/11111111-1111-4111-8111-111111111111',
    );
  });

  it('puts first what is waiting for the user', () => {
    mocks.purchases = {
      isLoading: false,
      isError: false,
      data: {
        items: [
          item(),
          item({
            transaction_id: '12121212-1212-4121-8121-121212121212',
            race_name: 'Behobia',
            technical_status: 'TRANSFER_SUBMITTED',
          }),
        ],
      },
    };

    render(<HistoryPage />);

    const [first] = screen.getAllByRole('link', { name: /Valencia|Behobia/ });
    expect(first).toHaveTextContent('Te toca confirmar el cambio');
  });

  it('does not offer receipts for sales', async () => {
    mocks.sales = {
      isLoading: false,
      isError: false,
      data: { items: [item({ race_name: 'Behobia' })] },
    };
    const user = userEvent.setup();

    render(<HistoryPage />);
    await user.click(screen.getByRole('tab', { name: 'Ventas' }));

    expect(await screen.findByText('Behobia')).toBeVisible();
    expect(screen.queryByRole('link', { name: 'Ver recibo' })).not.toBeInTheDocument();
  });
});
