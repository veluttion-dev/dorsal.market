import { ApiError, NotFoundError, ServerError } from '@dorsal/api-client';
import type { DisputeThread } from '@dorsal/schemas';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import AdminDisputePage from '../page';

const DISPUTE_ID = '99999999-9999-4999-8999-999999999999';
const TX_ID = '11111111-1111-4111-8111-111111111111';
const ADMIN_ID = '44444444-4444-4444-8444-444444444444';
const PROOF_URL = 'http://localhost:8000/api/v1/transactions/proofs/captura-cambio.png';

const mocks = vi.hoisted(() => ({
  session: { status: 'authenticated', data: null } as {
    status: string;
    data: { user: { id: string; isAdmin?: boolean } } | null;
  },
  dispute: {} as unknown,
  requested: [] as string[],
  postMutateAsync: vi.fn(),
  uploadMutateAsync: vi.fn(),
  resolveMutateAsync: vi.fn(),
  resolvePending: false,
  assign: vi.fn(),
  toastSuccess: vi.fn(),
  notFound: vi.fn(() => {
    throw new Error('NEXT_NOT_FOUND');
  }),
}));

vi.mock('react', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react')>();
  return { ...actual, use: () => ({ disputeId: '99999999-9999-4999-8999-999999999999' }) };
});

vi.mock('next-auth/react', () => ({
  useSession: () => mocks.session,
}));

vi.mock('@/features/users/hooks/use-me', () => ({
  useMe: () => ({ data: { id: '44444444-4444-4444-8444-444444444444' } }),
}));

vi.mock('next/navigation', () => ({
  notFound: mocks.notFound,
}));

vi.mock('sonner', () => ({
  toast: { success: mocks.toastSuccess, error: vi.fn() },
}));

vi.mock('@/features/transactions/hooks/use-admin-disputes', () => ({
  useAssignDispute: () => ({ mutate: mocks.assign, isPending: false }),
  useAdmins: () => ({
    data: [
      { id: '44444444-4444-4444-8444-444444444444', name: 'Yo' },
      { id: '66666666-6666-4666-8666-666666666666', name: 'Marta Ruiz' },
    ],
  }),
  useAdminDispute: (id: string) => {
    mocks.requested.push(id);
    return mocks.dispute;
  },
  usePostAdminDisputeMessage: () => ({ mutateAsync: mocks.postMutateAsync, isPending: false }),
  useUploadAdminDisputeImage: () => ({ mutateAsync: mocks.uploadMutateAsync, isPending: false }),
  useResolveDispute: () => ({
    mutateAsync: mocks.resolveMutateAsync,
    isPending: mocks.resolvePending,
  }),
}));

function makeThread(overrides: Partial<DisputeThread> = {}): DisputeThread {
  return {
    dispute_id: DISPUTE_ID,
    transaction_id: TX_ID,
    opened_by: '22222222-2222-4222-8222-222222222222',
    reason: 'El vendedor no ha hecho el cambio de titular en la web de la carrera',
    status: 'open',
    resolution_notes: null,
    resolved_at: null,
    created_at: '2026-12-04T11:20:00Z',
    viewer_role: 'admin',
    can_post: true,
    assigned_admin_id: ADMIN_ID,
    assigned_admin_name: 'Yo',
    transaction: {
      transaction_id: TX_ID,
      status: 'IN_DISPUTE',
      amount_eur: '45.00',
      dorsal_id: '55555555-5555-4555-8555-555555555555',
      race_name: 'Maratón de Valencia',
      bib_number: '18234',
      buyer_id: '22222222-2222-4222-8222-222222222222',
      buyer_name: 'Lucía Martín',
      seller_id: '33333333-3333-4333-8333-333333333333',
      seller_name: 'Javier Gómez',
      transfer_proof_url: PROOF_URL,
      disputed_at: '2026-12-04T11:20:00Z',
    },
    messages: [],
    ...overrides,
  };
}

const loaded = (thread: DisputeThread) => ({
  isPending: false,
  isError: false,
  error: null,
  data: thread,
});

function renderPage() {
  return render(<AdminDisputePage params={Promise.resolve({ disputeId: DISPUTE_ID })} />);
}

async function openResolution(name: string) {
  const user = userEvent.setup();
  renderPage();
  await user.click(screen.getByRole('button', { name }));
  const dialog = await screen.findByRole('dialog');
  return { user, dialog, notes: within(dialog).getByLabelText('Notas de la resolución') };
}

describe('AdminDisputePage', () => {
  beforeEach(() => {
    mocks.session = {
      status: 'authenticated',
      data: { user: { id: 'sub-de-cognito', isAdmin: true } },
    };
    mocks.dispute = loaded(makeThread());
    mocks.requested = [];
    mocks.postMutateAsync.mockReset();
    mocks.uploadMutateAsync.mockReset();
    mocks.resolveMutateAsync.mockReset();
    mocks.resolvePending = false;
    mocks.toastSuccess.mockReset();
    mocks.notFound.mockClear();
    mocks.assign.mockReset();
  });

  it('renders 404 for a signed-in user without the admin group', () => {
    mocks.session = { status: 'authenticated', data: { user: { id: 'u1', isAdmin: false } } };

    expect(() => renderPage()).toThrow('NEXT_NOT_FOUND');
  });

  it('loads the dispute of the route', () => {
    renderPage();

    expect(mocks.requested).toContain(DISPUTE_ID);
    expect(screen.getByRole('link', { name: 'Volver a las disputas' })).toHaveAttribute(
      'href',
      '/admin',
    );
  });

  it('shows loading, not found and other errors', () => {
    mocks.dispute = { isPending: true, isError: false, data: undefined };
    const first = renderPage();
    expect(screen.getByText('Cargando disputa…')).toBeVisible();
    first.unmount();

    mocks.dispute = {
      isPending: false,
      isError: true,
      error: new NotFoundError(),
      data: undefined,
    };
    const second = renderPage();
    expect(screen.getByRole('alert')).toHaveTextContent('Esta disputa no existe.');
    second.unmount();

    mocks.dispute = {
      isPending: false,
      isError: true,
      error: new ServerError(500),
      data: undefined,
    };
    renderPage();
    expect(screen.getByRole('alert')).toHaveTextContent(
      'No se pudo cargar la disputa. Error del servidor. Inténtalo de nuevo en unos minutos.',
    );
  });

  it('shows the transaction summary', () => {
    renderPage();

    const summary = within(screen.getByRole('region', { name: 'Resumen de la operación' }));
    expect(summary.getByText('Maratón de Valencia')).toBeVisible();
    expect(summary.getByText('18234')).toBeVisible();
    expect(summary.getByText(/45/)).toBeVisible();
    // Fila «Estado» (IN_DISPUTE) y fila «Disputa abierta» con la fecha.
    expect(summary.getAllByText('Disputa abierta')).toHaveLength(2);
    expect(summary.getByText('Lucía Martín')).toBeVisible();
    expect(summary.getByText('Javier Gómez')).toBeVisible();
    expect(summary.getByText(TX_ID)).toBeVisible();
  });

  it('falls back to ids and placeholders in the summary', () => {
    const thread = makeThread();
    mocks.dispute = loaded(
      makeThread({
        transaction: {
          ...thread.transaction,
          race_name: null,
          bib_number: null,
          buyer_name: null,
          seller_name: null,
          disputed_at: null,
        },
      }),
    );

    renderPage();

    const summary = within(screen.getByRole('region', { name: 'Resumen de la operación' }));
    expect(summary.getByText('Sin nombre')).toBeVisible();
    expect(summary.getByText('—')).toBeVisible();
    expect(summary.getByText(thread.transaction.buyer_id)).toBeVisible();
    expect(summary.getAllByText('Disputa abierta')).toHaveLength(1);
  });

  it('shows an image proof inline and as a link', () => {
    renderPage();

    const proof = within(screen.getByRole('region', { name: 'Prueba del vendedor' }));
    expect(
      proof.getByRole('img', { name: 'Prueba de transferencia enviada por el vendedor' }),
    ).toHaveAttribute('src', PROOF_URL);
    expect(proof.getByRole('link', { name: 'Abrir prueba en otra pestaña' })).toHaveAttribute(
      'href',
      PROOF_URL,
    );
  });

  it('only links a PDF proof and explains a missing proof', () => {
    const thread = makeThread();
    mocks.dispute = loaded(
      makeThread({
        transaction: { ...thread.transaction, transfer_proof_url: 'https://cdn.x/prueba.pdf' },
      }),
    );
    const first = renderPage();
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Abrir prueba en otra pestaña' })).toBeVisible();
    first.unmount();

    mocks.dispute = loaded(
      makeThread({ transaction: { ...thread.transaction, transfer_proof_url: null } }),
    );
    renderPage();
    expect(screen.getByText('El vendedor no ha enviado ninguna prueba.')).toBeVisible();
  });

  it('lets the admin write to the parties', async () => {
    mocks.postMutateAsync.mockResolvedValueOnce({});
    const user = userEvent.setup();
    renderPage();

    expect(screen.getByRole('heading', { name: 'Conversación con las partes' })).toBeVisible();
    expect(screen.getByText(/Pide a comprador o vendedor la información/)).toBeVisible();
    await user.type(screen.getByLabelText('Tu respuesta'), 'Comprador, ¿te llegó el email?');
    await user.click(screen.getByRole('button', { name: 'Enviar mensaje' }));

    expect(mocks.postMutateAsync).toHaveBeenCalledWith({
      body: 'Comprador, ¿te llegó el email?',
      image_keys: [],
    });
    expect(mocks.uploadMutateAsync).not.toHaveBeenCalled();
  });

  it('lets the admin attach an image: uploads it by dispute and posts its key', async () => {
    const createObjectURL = vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:ampliada');
    const revokeObjectURL = vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});
    mocks.uploadMutateAsync.mockResolvedValueOnce('disputes/admin-k1');
    mocks.postMutateAsync.mockResolvedValueOnce({});
    const user = userEvent.setup();
    renderPage();
    const file = new File(['png'], 'ampliada.png', { type: 'image/png' });

    await user.upload(screen.getByLabelText('Seleccionar imágenes para adjuntar'), file);
    await user.click(screen.getByRole('button', { name: 'Enviar mensaje' }));

    await waitFor(() =>
      expect(mocks.postMutateAsync).toHaveBeenCalledWith({
        body: '',
        image_keys: ['disputes/admin-k1'],
      }),
    );
    expect(mocks.uploadMutateAsync).toHaveBeenCalledWith(file);
    createObjectURL.mockRestore();
    revokeObjectURL.mockRestore();
  });

  it('opens a confirmation with notes before refunding the buyer', async () => {
    const { dialog, notes } = await openResolution('Reembolsar al comprador');

    expect(within(dialog).getByText('¿Reembolsar al comprador?')).toBeVisible();
    expect(within(dialog).getByText(/no se puede deshacer/)).toBeVisible();
    expect(within(dialog).getByText('0/10–2000')).toBeVisible();
    expect(
      within(dialog).getByText('Explica la decisión con al menos 10 caracteres.'),
    ).toBeVisible();
    expect(within(dialog).getByRole('button', { name: 'Reembolsar al comprador' })).toBeDisabled();
    expect(notes).toHaveValue('');
    expect(mocks.resolveMutateAsync).not.toHaveBeenCalled();
  });

  it('resolves in favour of the buyer with trimmed notes', async () => {
    mocks.resolveMutateAsync.mockResolvedValueOnce(undefined);
    const { user, dialog, notes } = await openResolution('Reembolsar al comprador');

    await user.type(notes, '  No hay prueba del cambio de titular  ');
    await user.click(within(dialog).getByRole('button', { name: 'Reembolsar al comprador' }));

    expect(mocks.resolveMutateAsync).toHaveBeenCalledWith({
      resolution: 'buyer',
      notes: 'No hay prueba del cambio de titular',
    });
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(mocks.toastSuccess).toHaveBeenCalledWith(
      'Disputa resuelta: reembolso al comprador en curso.',
    );
  });

  it('releases the payment to the seller', async () => {
    mocks.resolveMutateAsync.mockResolvedValueOnce(undefined);
    const { user, dialog, notes } = await openResolution('Liberar pago al vendedor');

    expect(within(dialog).getByText('¿Liberar el pago al vendedor?')).toBeVisible();
    await user.type(notes, 'El cambio de titular está acreditado');
    await user.click(within(dialog).getByRole('button', { name: 'Liberar pago al vendedor' }));

    expect(mocks.resolveMutateAsync).toHaveBeenCalledWith({
      resolution: 'seller',
      notes: 'El cambio de titular está acreditado',
    });
    await waitFor(() =>
      expect(mocks.toastSuccess).toHaveBeenCalledWith(
        'Disputa resuelta: pago liberado al vendedor.',
      ),
    );
  });

  it('blocks notes over 2000 characters', async () => {
    const { dialog, notes } = await openResolution('Liberar pago al vendedor');

    fireEvent.change(notes, { target: { value: 'a'.repeat(2001) } });

    expect(within(dialog).getByText('2001/10–2000')).toBeVisible();
    expect(
      within(dialog).getByText('Las notas admiten como máximo 2000 caracteres.'),
    ).toBeVisible();
    expect(within(dialog).getByRole('button', { name: 'Liberar pago al vendedor' })).toBeDisabled();
  });

  it('keeps the dialog open and shows a Stripe failure', async () => {
    mocks.resolveMutateAsync.mockRejectedValueOnce(
      new ApiError('HTTP 502', 502, { detail: 'Internal server error' }),
    );
    const { user, dialog, notes } = await openResolution('Reembolsar al comprador');

    await user.type(notes, 'No hay prueba del cambio de titular');
    await user.click(within(dialog).getByRole('button', { name: 'Reembolsar al comprador' }));

    expect(await within(dialog).findByRole('alert')).toHaveTextContent(
      'Error interno del servidor. Inténtalo de nuevo en unos minutos.',
    );
    expect(screen.getByRole('dialog')).toBeVisible();
    expect(mocks.toastSuccess).not.toHaveBeenCalled();

    await user.type(notes, '.');
    expect(within(dialog).queryByRole('alert')).not.toBeInTheDocument();
  });

  it('cancels without resolving', async () => {
    const { user, dialog } = await openResolution('Reembolsar al comprador');

    await user.click(within(dialog).getByRole('button', { name: 'Cancelar' }));

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(mocks.resolveMutateAsync).not.toHaveBeenCalled();
  });

  it('locks the dialog while resolving', async () => {
    mocks.resolvePending = true;
    const { dialog } = await openResolution('Reembolsar al comprador');

    expect(within(dialog).getByRole('button', { name: 'Resolviendo…' })).toBeDisabled();
    expect(within(dialog).getByRole('button', { name: 'Cancelar' })).toBeDisabled();
  });

  it.each(['resolved_buyer', 'resolved_seller', 'auto_resolved'] as const)(
    'hides the resolution panel and closes the thread when %s',
    (status) => {
      mocks.dispute = loaded(
        makeThread({ status, can_post: false, resolution_notes: 'Decisión tomada' }),
      );

      renderPage();

      expect(
        screen.queryByRole('button', { name: 'Reembolsar al comprador' }),
      ).not.toBeInTheDocument();
      expect(screen.queryByLabelText('Tu respuesta')).not.toBeInTheDocument();
      expect(screen.getByText('La disputa está resuelta: el hilo queda cerrado.')).toBeVisible();
      expect(screen.getByText('Decisión tomada')).toBeVisible();
    },
  );

  it('keeps the resolution panel in admin_reviewing', () => {
    mocks.dispute = loaded(makeThread({ status: 'admin_reviewing' }));

    renderPage();

    expect(screen.getByRole('heading', { name: 'Dictar resolución' })).toBeVisible();
  });

  it('keeps an unassigned dispute read-only until I take it', async () => {
    mocks.dispute = loaded(makeThread({ assigned_admin_id: null, assigned_admin_name: null }));
    const user = userEvent.setup();
    renderPage();

    expect(screen.getByText('Sin asignar')).toBeVisible();
    expect(screen.queryByRole('button', { name: 'Reembolsar al comprador' })).toBeNull();
    expect(screen.queryByRole('textbox')).toBeNull();

    await user.click(screen.getByRole('button', { name: 'Asignármela' }));

    expect(mocks.assign).toHaveBeenCalledWith(
      { disputeId: DISPUTE_ID, admin_id: ADMIN_ID, expected_admin_id: null },
      expect.anything(),
    );
  });

  it('lets me take over the dispute of a colleague', async () => {
    const other = '66666666-6666-4666-8666-666666666666';
    mocks.dispute = loaded(
      makeThread({ assigned_admin_id: other, assigned_admin_name: 'Marta Ruiz' }),
    );
    const user = userEvent.setup();
    renderPage();

    expect(screen.getByText('La lleva Marta Ruiz')).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Quedármela' }));

    expect(mocks.assign).toHaveBeenCalledWith(
      { disputeId: DISPUTE_ID, admin_id: ADMIN_ID, expected_admin_id: other },
      expect.anything(),
    );
  });

  it('lets me pass my dispute to a colleague', async () => {
    const user = userEvent.setup();
    renderPage();

    await user.selectOptions(screen.getByLabelText('Reasignar a'), 'Marta Ruiz');

    expect(mocks.assign).toHaveBeenCalledWith(
      {
        disputeId: DISPUTE_ID,
        admin_id: '66666666-6666-4666-8666-666666666666',
        expected_admin_id: ADMIN_ID,
      },
      expect.anything(),
    );
  });
});
