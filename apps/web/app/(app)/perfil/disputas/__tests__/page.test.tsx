import { ServerError } from '@dorsal/api-client';
import type { MyDisputeItem } from '@dorsal/schemas';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import MyDisputesPage from '../page';

const mocks = vi.hoisted(() => ({
  result: {} as unknown,
  queries: [] as unknown[],
}));

vi.mock('@/features/transactions/hooks/use-my-disputes', () => ({
  useMyDisputes: (query: unknown) => {
    mocks.queries.push(query);
    return mocks.result;
  },
}));

const buyerDispute: MyDisputeItem = {
  dispute_id: '99999999-9999-4999-8999-999999999999',
  transaction_id: '11111111-1111-4111-8111-111111111111',
  my_role: 'buyer',
  status: 'admin_reviewing',
  reason: 'El vendedor no ha hecho el cambio de titular',
  race_name: 'Maratón de Valencia',
  transaction_status: 'IN_DISPUTE',
  created_at: '2026-12-04T11:20:00Z',
  resolved_at: null,
};

const sellerDispute: MyDisputeItem = {
  dispute_id: '88888888-8888-4888-8888-888888888888',
  transaction_id: '12121212-1212-4121-8121-121212121212',
  my_role: 'seller',
  status: 'resolved_seller',
  reason: 'El comprador dice que el dorsal no está a su nombre',
  race_name: null,
  transaction_status: 'RELEASED_TO_SELLER',
  created_at: '2026-11-20T08:00:00Z',
  resolved_at: '2026-11-22T10:30:00Z',
};

function page(items: MyDisputeItem[], extra: Partial<{ total_pages: number; page: number }> = {}) {
  return {
    isLoading: false,
    isError: false,
    error: null,
    data: { items, total: items.length, page: 1, page_size: 20, total_pages: 1, ...extra },
  };
}

describe('MyDisputesPage', () => {
  beforeEach(() => {
    mocks.queries = [];
    mocks.result = page([]);
  });

  it('asks for the first page of 20', () => {
    render(<MyDisputesPage />);

    expect(screen.getByRole('heading', { name: 'Mis disputas' })).toBeVisible();
    expect(mocks.queries.at(-1)).toEqual({ page: 1, page_size: 20 });
  });

  it('shows a loading state', () => {
    mocks.result = { isLoading: true, isError: false, data: undefined };

    render(<MyDisputesPage />);

    expect(screen.getByText('Cargando disputas...')).toBeVisible();
    expect(screen.queryByText('No tienes disputas.')).not.toBeInTheDocument();
  });

  it('shows a translated load error', () => {
    mocks.result = {
      isLoading: false,
      isError: true,
      error: new ServerError(500),
      data: undefined,
    };

    render(<MyDisputesPage />);

    expect(screen.getByRole('alert')).toHaveTextContent(
      'No se pudieron cargar tus disputas. Error del servidor. Inténtalo de nuevo en unos minutos.',
    );
  });

  it('shows an empty state', () => {
    render(<MyDisputesPage />);

    expect(screen.getByText('No tienes disputas.')).toBeVisible();
  });

  it('lists disputes as buyer and seller with status and a link to the thread', () => {
    mocks.result = page([buyerDispute, sellerDispute]);

    render(<MyDisputesPage />);

    expect(screen.getByRole('heading', { name: 'Maratón de Valencia' })).toBeVisible();
    expect(screen.getByText('En revisión por soporte')).toBeVisible();
    expect(screen.getByText('Como comprador · Operación: Disputa abierta')).toBeVisible();
    expect(screen.getByRole('heading', { name: 'Carrera sin nombre' })).toBeVisible();
    expect(screen.getByText('Resuelta a favor del vendedor')).toBeVisible();
    expect(screen.getByText('Como vendedor · Operación: Fondos liberados')).toBeVisible();
    expect(screen.getByText(/Resuelta el/)).toBeVisible();
    expect(
      screen.getAllByRole('link', { name: 'Ver disputa' }).map((a) => a.getAttribute('href')),
    ).toEqual([
      '/compra/11111111-1111-4111-8111-111111111111#disputa',
      '/compra/12121212-1212-4121-8121-121212121212#disputa',
    ]);
  });

  it('paginates when there is more than one page', async () => {
    mocks.result = page([buyerDispute], { total_pages: 3 });
    const user = userEvent.setup();

    render(<MyDisputesPage />);

    expect(screen.getByText('Página 1 de 3')).toBeVisible();
    expect(screen.getByRole('button', { name: 'Anterior' })).toBeDisabled();
    await user.click(screen.getByRole('button', { name: 'Siguiente' }));

    expect(mocks.queries.at(-1)).toEqual({ page: 2, page_size: 20 });
    expect(screen.getByText('Página 2 de 3')).toBeVisible();
    expect(screen.getByRole('button', { name: 'Anterior' })).toBeEnabled();
  });

  it('hides the pagination with a single page', () => {
    mocks.result = page([buyerDispute]);

    render(<MyDisputesPage />);

    expect(screen.queryByRole('button', { name: 'Siguiente' })).not.toBeInTheDocument();
  });
});
