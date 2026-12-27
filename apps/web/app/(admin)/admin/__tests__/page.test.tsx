import { ForbiddenError } from '@dorsal/api-client';
import type { AdminDisputeSummary } from '@dorsal/schemas';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import AdminPage from '../page';

const mocks = vi.hoisted(() => ({
  session: { status: 'authenticated', data: { user: { id: 'sub-de-cognito', isAdmin: true } } } as {
    status: string;
    data: { user: { id: string; isAdmin?: boolean } } | null;
  },
  search: new URLSearchParams(),
  result: {} as unknown,
  queries: [] as unknown[],
  assign: vi.fn(),
  notFound: vi.fn(() => {
    throw new Error('NEXT_NOT_FOUND');
  }),
}));

vi.mock('@/features/users/hooks/use-me', () => ({
  useMe: () => ({ data: { id: 'admin-1' } }),
}));

vi.mock('next-auth/react', () => ({
  useSession: () => mocks.session,
}));

vi.mock('next/navigation', () => ({
  useSearchParams: () => mocks.search,
  notFound: mocks.notFound,
}));

vi.mock('@/features/transactions/hooks/use-admin-disputes', () => ({
  useAssignDispute: () => ({ mutate: mocks.assign, isPending: false }),
  useAdminDisputes: (query: unknown) => {
    mocks.queries.push(query);
    return mocks.result;
  },
}));

const openDispute: AdminDisputeSummary = {
  dispute_id: '99999999-9999-4999-8999-999999999999',
  transaction_id: '11111111-1111-4111-8111-111111111111',
  opened_by: '22222222-2222-4222-8222-222222222222',
  reason: 'El vendedor no ha hecho el cambio de titular',
  status: 'admin_reviewing',
  created_at: '2026-12-04T11:20:00Z',
  resolved_at: null,
  assigned_admin_id: null,
  assigned_admin_name: null,
};

function loaded(items: AdminDisputeSummary[], totalPages = 1) {
  return {
    isPending: false,
    isError: false,
    error: null,
    data: { items, total: items.length, page: 1, page_size: 20, total_pages: totalPages },
  };
}

describe('AdminPage', () => {
  beforeEach(() => {
    mocks.session = {
      status: 'authenticated',
      data: { user: { id: 'sub-de-cognito', isAdmin: true } },
    };
    mocks.search = new URLSearchParams();
    mocks.result = loaded([]);
    mocks.queries = [];
    mocks.notFound.mockClear();
    mocks.assign.mockReset();
  });

  it('renders 404 for a signed-in user without the admin group', () => {
    mocks.session = { status: 'authenticated', data: { user: { id: 'u1', isAdmin: false } } };

    expect(() => render(<AdminPage />)).toThrow('NEXT_NOT_FOUND');
    expect(mocks.notFound).toHaveBeenCalled();
  });

  it('does not 404 while the session is loading', () => {
    mocks.session = { status: 'loading', data: null };

    render(<AdminPage />);

    expect(mocks.notFound).not.toHaveBeenCalled();
  });

  it('lists open disputes by default with a review link', () => {
    mocks.result = loaded([openDispute]);

    render(<AdminPage />);

    expect(screen.getByRole('heading', { name: 'Disputas' })).toBeVisible();
    expect(mocks.queries.at(-1)).toEqual({ status: 'open', page: 1, page_size: 20 });
    expect(screen.getByRole('link', { name: 'Abiertas' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('heading', { name: 'Operación 11111111' })).toBeVisible();
    expect(screen.getByText('En revisión por soporte')).toBeVisible();
    expect(screen.getByText('El vendedor no ha hecho el cambio de titular')).toBeVisible();
    expect(screen.getByRole('link', { name: 'Revisar' })).toHaveAttribute(
      'href',
      '/admin/disputas/99999999-9999-4999-8999-999999999999',
    );
  });

  it.each([
    ['resolved', 'Resueltas', 'Aún no hay disputas resueltas.'],
    ['all', 'Todas', 'No hay disputas.'],
  ] as const)('applies the %s filter from the URL', (value, label, empty) => {
    mocks.search = new URLSearchParams({ estado: value });

    render(<AdminPage />);

    expect(mocks.queries.at(-1)).toEqual({ status: value, page: 1, page_size: 20 });
    expect(screen.getByRole('link', { name: label })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByText(empty)).toBeVisible();
  });

  it('falls back to open for an unknown filter', () => {
    mocks.search = new URLSearchParams({ estado: 'admin_reviewing' });

    render(<AdminPage />);

    expect(mocks.queries.at(-1)).toEqual({ status: 'open', page: 1, page_size: 20 });
    expect(screen.getByText('No hay disputas abiertas.')).toBeVisible();
  });

  it('links each filter to its URL', () => {
    render(<AdminPage />);

    expect(
      ['Abiertas', 'Las mías', 'Resueltas', 'Todas'].map((name) =>
        screen.getByRole('link', { name }).getAttribute('href'),
      ),
    ).toEqual([
      '/admin?estado=open',
      '/admin?estado=mine',
      '/admin?estado=resolved',
      '/admin?estado=all',
    ]);
  });

  it('shows resolved dates', () => {
    mocks.search = new URLSearchParams({ estado: 'resolved' });
    mocks.result = loaded([
      { ...openDispute, status: 'resolved_buyer', resolved_at: '2026-12-06T09:00:00Z' },
    ]);

    render(<AdminPage />);

    expect(screen.getByText('Resuelta a favor del comprador')).toBeVisible();
    expect(screen.getByText(/Resuelta el/)).toBeVisible();
  });

  it('shows loading and translated errors', () => {
    mocks.result = { isPending: true, isError: false, data: undefined };
    const { unmount } = render(<AdminPage />);
    expect(screen.getByText('Cargando disputas…')).toBeVisible();
    unmount();

    mocks.result = {
      isPending: false,
      isError: true,
      error: new ForbiddenError(),
      data: undefined,
    };
    render(<AdminPage />);
    expect(screen.getByRole('alert')).toHaveTextContent(
      'No se pudieron cargar las disputas. No tienes permiso para hacer esta operación.',
    );
  });

  it('paginates the list', async () => {
    mocks.result = loaded([openDispute], 2);
    const user = userEvent.setup();

    render(<AdminPage />);
    expect(screen.getByText('Página 1 de 2')).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Siguiente' }));

    expect(mocks.queries.at(-1)).toEqual({ status: 'open', page: 2, page_size: 20 });
    expect(screen.getByRole('button', { name: 'Siguiente' })).toBeDisabled();
  });

  it('asks only for my open disputes in «Las mías»', () => {
    mocks.search = new URLSearchParams({ estado: 'mine' });

    render(<AdminPage />);

    expect(mocks.queries.at(-1)).toEqual({ status: 'open', mine: true, page: 1, page_size: 20 });
    expect(screen.getByText('No tienes disputas asignadas.')).toBeVisible();
  });

  it('lets me take an unassigned dispute from the list', async () => {
    mocks.result = loaded([{ ...openDispute, status: 'open' }]);
    const user = userEvent.setup();
    render(<AdminPage />);

    await user.click(screen.getByRole('button', { name: 'Asignármela' }));

    expect(mocks.assign).toHaveBeenCalledWith(
      { disputeId: openDispute.dispute_id, admin_id: 'admin-1', expected_admin_id: null },
      expect.anything(),
    );
  });

  it('shows who is handling an assigned dispute', () => {
    mocks.result = loaded([
      { ...openDispute, assigned_admin_id: 'other', assigned_admin_name: 'Marta Ruiz' },
    ]);

    render(<AdminPage />);

    expect(screen.getByText('La lleva Marta Ruiz')).toBeVisible();
    expect(screen.queryByRole('button', { name: 'Asignármela' })).not.toBeInTheDocument();
  });
});
