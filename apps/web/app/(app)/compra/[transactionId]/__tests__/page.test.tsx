import { NotFoundError, ServerError } from '@dorsal/api-client';
import type {
  BuyerTransactionDetail,
  DisputeThread,
  SellerTransactionDetail,
  TransactionStatus,
} from '@dorsal/schemas';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import TransactionTrackingPage from '../page';

const TX_ID = '11111111-1111-4111-8111-111111111111';
const VIEWER_ID = '22222222-2222-4222-8222-222222222222';
const OTHER_ID = '33333333-3333-4333-8333-333333333333';

const mocks = vi.hoisted(() => ({
  buyer: {} as unknown,
  seller: {} as unknown,
  thread: {} as unknown,
  threadCalls: [] as Array<{ transactionId: unknown; options: unknown }>,
  postMutateAsync: vi.fn(),
  uploadMutateAsync: vi.fn(),
  postPending: false,
  toastSuccess: vi.fn(),
}));

vi.mock('react', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react')>();
  return {
    ...actual,
    use: () => ({ transactionId: '11111111-1111-4111-8111-111111111111' }),
  };
});

const sessionState = vi.hoisted(() => ({ isAdmin: false }));

vi.mock('next-auth/react', () => ({
  useSession: () => ({
    data: { user: { id: 'sub-de-cognito', isAdmin: sessionState.isAdmin } },
  }),
}));

vi.mock('@/features/users/hooks/use-me', () => ({
  useMe: () => ({ data: { id: '22222222-2222-4222-8222-222222222222' } }),
}));

vi.mock('sonner', () => ({
  toast: { success: mocks.toastSuccess, error: vi.fn() },
}));

vi.mock('@/features/transactions/hooks/use-buyer-transaction', () => ({
  useBuyerTransaction: () => mocks.buyer,
}));

vi.mock('@/features/transactions/hooks/use-seller-transaction', () => ({
  useSellerTransaction: () => mocks.seller,
}));

vi.mock('@/features/transactions/hooks/use-dispute-thread', () => ({
  useDisputeThread: (transactionId: unknown, options: unknown) => {
    mocks.threadCalls.push({ transactionId, options });
    return mocks.thread;
  },
  usePostDisputeMessage: () => ({
    mutateAsync: mocks.postMutateAsync,
    isPending: mocks.postPending,
  }),
  useUploadDisputeImage: () => ({ mutateAsync: mocks.uploadMutateAsync, isPending: false }),
}));

vi.mock('@/components/transaction/confirm-action.client', () => ({
  ConfirmAction: () => <div>Confirm action</div>,
}));

vi.mock('@/components/transaction/transfer-actions.client', () => ({
  TransferActions: () => <div>Transfer actions</div>,
}));

vi.mock('@/components/transaction/tracking-timeline.client', () => ({
  TrackingTimeline: () => <div>Timeline</div>,
}));

vi.mock('@/components/transaction/seller-problem-report.client', () => ({
  SellerProblemReport: () => <div>Seller problem report</div>,
}));

vi.mock('@/features/users/components/review-prompt.client', () => ({
  ReviewPrompt: () => <div>Review form</div>,
}));

const base = {
  transaction_id: TX_ID,
  lifecycle_state: 'DISPUTED',
  transfer_proof_url: null,
  order_summary: {
    dorsal_id: '55555555-5555-4555-8555-555555555555',
    race_name: 'Maratón de Valencia',
    bib_number: '18234',
    amount_eur: 45,
  },
  timeline: [],
  seller_deadline_at: null,
  buyer_deadline_at: null,
};

function buyerTx(status: TransactionStatus): BuyerTransactionDetail {
  return {
    ...base,
    status,
    seller_contact: {
      seller_id: OTHER_ID,
      full_name: 'Javier Gómez',
      phone_number: '612345678',
      whatsapp_number: null,
      email: 'javier@example.com',
    },
    buyer_data_checklist: [],
  };
}

function sellerTx(status: TransactionStatus): SellerTransactionDetail {
  return {
    ...base,
    status,
    buyer_contact: {
      buyer_id: OTHER_ID,
      full_name: 'Lucía Martín',
      phone_number: '600000000',
      whatsapp_number: null,
      email: 'lucia@example.com',
    },
    buyer_profile: null,
  };
}

function thread(overrides: Partial<DisputeThread> = {}): DisputeThread {
  return {
    dispute_id: '99999999-9999-4999-8999-999999999999',
    transaction_id: TX_ID,
    opened_by: VIEWER_ID,
    reason: 'El vendedor no ha hecho el cambio de titular',
    status: 'open',
    resolution_notes: null,
    resolved_at: null,
    created_at: '2026-12-04T11:20:00Z',
    viewer_role: 'buyer',
    can_post: true,
    assigned_admin_id: null,
    assigned_admin_name: null,
    transaction: {
      transaction_id: TX_ID,
      status: 'IN_DISPUTE',
      amount_eur: '45.00',
      dorsal_id: '55555555-5555-4555-8555-555555555555',
      race_name: 'Maratón de Valencia',
      bib_number: '18234',
      buyer_id: VIEWER_ID,
      buyer_name: 'Ana Buyer',
      seller_id: OTHER_ID,
      seller_name: 'Javier Gómez',
      transfer_proof_url: null,
      disputed_at: '2026-12-04T11:20:00Z',
    },
    messages: [],
    ...overrides,
  };
}

const loaded = (data: unknown) => ({ isLoading: false, isPending: false, isError: false, data });
const failed = { isLoading: false, isPending: false, isError: true, data: undefined };

function renderPage() {
  return render(<TransactionTrackingPage params={Promise.resolve({ transactionId: 'ignored' })} />);
}

describe('TransactionTrackingPage', () => {
  beforeEach(() => {
    mocks.buyer = { isLoading: false, isError: false, data: null };
    mocks.seller = { isLoading: false, isError: false, data: null };
    mocks.thread = { isError: false, error: null, data: undefined };
    mocks.threadCalls = [];
    mocks.postMutateAsync.mockReset();
    mocks.uploadMutateAsync.mockReset();
    mocks.postPending = false;
    mocks.toastSuccess.mockReset();
  });

  afterEach(() => {
    window.location.hash = '';
  });

  it('shows an explicit error when neither buyer nor seller detail can load', () => {
    mocks.buyer = { isLoading: false, isError: true, data: undefined };
    mocks.seller = { isLoading: false, isError: true, data: undefined };

    renderPage();

    expect(screen.getByRole('alert')).toHaveTextContent(/no se pudo cargar el seguimiento/i);
  });

  it('offers confirm/dispute in TRANSFER_SUBMITTED without asking for a thread', () => {
    mocks.buyer = loaded(buyerTx('TRANSFER_SUBMITTED'));
    mocks.seller = failed;

    renderPage();

    expect(screen.getByText('Confirm action')).toBeVisible();
    expect(mocks.threadCalls.at(-1)).toEqual({
      transactionId: TX_ID,
      options: { enabled: false },
    });
    expect(screen.queryByText('Ver estado de la disputa')).not.toBeInTheDocument();
  });

  it.each(['PAYMENT_RECEIVED', 'TRANSFER_IN_PROGRESS'] as const)(
    'hides the buyer action card in %s',
    (status) => {
      mocks.buyer = loaded(buyerTx(status));
      mocks.seller = failed;

      renderPage();

      expect(screen.queryByText('Confirm action')).not.toBeInTheDocument();
    },
  );

  it('replaces «Abrir disputa» with «Ver estado de la disputa» in IN_DISPUTE', () => {
    mocks.buyer = loaded(buyerTx('IN_DISPUTE'));
    mocks.seller = failed;
    mocks.thread = loaded(thread());

    renderPage();

    expect(screen.getByRole('heading', { name: 'Ver estado de la disputa' })).toBeVisible();
    expect(screen.queryByText('Confirm action')).not.toBeInTheDocument();
    expect(screen.getByLabelText('Tu respuesta')).toBeVisible();
    expect(mocks.threadCalls.at(-1)?.options).toEqual({ enabled: true });
  });

  it('ofrece al admin el acceso al panel de la disputa, y a nadie más', () => {
    mocks.buyer = loaded(buyerTx('IN_DISPUTE'));
    mocks.seller = failed;
    mocks.thread = loaded(thread());

    renderPage();
    expect(screen.queryByRole('link', { name: /panel de admin/i })).not.toBeInTheDocument();
    cleanup();

    sessionState.isAdmin = true;
    try {
      renderPage();
      expect(screen.getByRole('link', { name: /panel de admin/i })).toHaveAttribute(
        'href',
        expect.stringMatching(/^\/admin\/disputas\/.+/),
      );
    } finally {
      sessionState.isAdmin = false;
    }
  });

  it('anchors the thread as #disputa and scrolls to it from a link', async () => {
    const scrollIntoView = vi.fn();
    Element.prototype.scrollIntoView = scrollIntoView;
    window.location.hash = '#disputa';
    mocks.buyer = loaded(buyerTx('IN_DISPUTE'));
    mocks.seller = failed;
    mocks.thread = loaded(thread());

    const { container } = renderPage();

    expect(container.querySelector('#disputa')).not.toBeNull();
    await waitFor(() => expect(scrollIntoView).toHaveBeenCalledWith({ behavior: 'smooth' }));
  });

  it('announces the thread while loading in IN_DISPUTE', () => {
    mocks.buyer = loaded(buyerTx('IN_DISPUTE'));
    mocks.seller = failed;

    renderPage();

    expect(screen.getByText('Cargando la disputa...')).toBeVisible();
  });

  it('shows nothing for a closed transaction without dispute (404)', () => {
    mocks.buyer = loaded(buyerTx('RELEASED_TO_SELLER'));
    mocks.seller = failed;
    mocks.thread = { isError: true, error: new NotFoundError(), data: undefined };

    renderPage();

    expect(screen.queryByText('Ver estado de la disputa')).not.toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(screen.getByText('Review form')).toBeVisible();
  });

  it('does not announce a loading thread for a closed transaction', () => {
    mocks.buyer = loaded(buyerTx('REFUNDED_TO_BUYER'));
    mocks.seller = failed;

    renderPage();

    expect(screen.queryByText('Cargando la disputa...')).not.toBeInTheDocument();
  });

  it('shows a past dispute as read only with its resolution', () => {
    mocks.buyer = loaded(buyerTx('REFUNDED_TO_BUYER'));
    mocks.seller = failed;
    mocks.thread = loaded(
      thread({
        status: 'resolved_buyer',
        can_post: false,
        resolution_notes: 'Reembolso íntegro',
        resolved_at: '2026-12-06T09:00:00Z',
      }),
    );

    renderPage();

    expect(screen.getByText('Reembolso íntegro')).toBeVisible();
    expect(screen.queryByLabelText('Tu respuesta')).not.toBeInTheDocument();
  });

  it('shows a translated error when the thread fails for another reason', () => {
    mocks.buyer = loaded(buyerTx('IN_DISPUTE'));
    mocks.seller = failed;
    mocks.thread = { isError: true, error: new ServerError(500), data: undefined };

    renderPage();

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Error del servidor. Inténtalo de nuevo en unos minutos.',
    );
  });

  it('lets the seller see and answer the thread', async () => {
    mocks.buyer = failed;
    mocks.seller = loaded(sellerTx('IN_DISPUTE'));
    mocks.thread = loaded(thread({ opened_by: OTHER_ID, viewer_role: 'seller', messages: [] }));
    mocks.postMutateAsync.mockResolvedValueOnce({});
    const user = userEvent.setup();

    renderPage();

    expect(screen.getByText('Venta')).toBeVisible();
    expect(screen.getByText('Transfer actions')).toBeVisible();
    await user.type(screen.getByLabelText('Tu respuesta'), 'Hice el cambio el lunes');
    await user.click(screen.getByRole('button', { name: 'Enviar mensaje' }));

    expect(mocks.postMutateAsync).toHaveBeenCalledWith({
      body: 'Hice el cambio el lunes',
      image_keys: [],
    });
    await waitFor(() => expect(mocks.toastSuccess).toHaveBeenCalledWith('Mensaje enviado'));
  });

  it('uploads attached images through the transaction and posts text with their keys', async () => {
    const createObjectURL = vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:captura');
    const revokeObjectURL = vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});
    mocks.buyer = loaded(buyerTx('IN_DISPUTE'));
    mocks.seller = failed;
    mocks.thread = loaded(thread());
    mocks.uploadMutateAsync.mockResolvedValueOnce('disputes/k1');
    mocks.postMutateAsync.mockResolvedValueOnce({});
    const user = userEvent.setup();
    renderPage();
    const file = new File(['png'], 'captura.png', { type: 'image/png' });

    await user.type(screen.getByLabelText('Tu respuesta'), 'Adjunto la captura');
    await user.upload(screen.getByLabelText('Seleccionar imágenes para adjuntar'), file);
    await user.click(screen.getByRole('button', { name: 'Enviar mensaje' }));

    await waitFor(() =>
      expect(mocks.postMutateAsync).toHaveBeenCalledWith({
        body: 'Adjunto la captura',
        image_keys: ['disputes/k1'],
      }),
    );
    expect(mocks.uploadMutateAsync).toHaveBeenCalledWith(file);
    await waitFor(() => expect(mocks.toastSuccess).toHaveBeenCalledWith('Mensaje enviado'));
    createObjectURL.mockRestore();
    revokeObjectURL.mockRestore();
  });

  it('shows the seller problem report only on closed sales', () => {
    mocks.buyer = failed;
    mocks.seller = loaded(sellerTx('RELEASED_TO_SELLER'));
    mocks.thread = { isError: true, error: new NotFoundError(), data: undefined };

    renderPage();

    expect(screen.getByText('Seller problem report')).toBeVisible();
  });

  it('shows the seller the buyer data needed for the transfer, and never to the buyer', () => {
    const profile = {
      buyer_id: OTHER_ID,
      full_name: 'Lucía Martín',
      dni: '00000002W',
      phone_number: null,
      whatsapp_number: null,
      t_shirt_size: 'M',
      estimated_time: null,
      medical_info: null,
      emergency_contact: null,
    };
    mocks.buyer = failed;
    mocks.seller = loaded({ ...sellerTx('PAYMENT_RECEIVED'), buyer_profile: profile });

    renderPage();

    expect(screen.getByText('00000002W')).toBeVisible();
    expect(screen.getByText('lucia@example.com')).toBeVisible();
    expect(screen.queryByText('Información médica')).not.toBeInTheDocument();
    cleanup();

    mocks.buyer = loaded(buyerTx('PAYMENT_RECEIVED'));
    mocks.seller = failed;
    renderPage();

    expect(screen.queryByText('00000002W')).not.toBeInTheDocument();
  });

  it('tells the buyer that silence releases the money, with the deadline', () => {
    mocks.buyer = loaded({
      ...buyerTx('TRANSFER_SUBMITTED'),
      buyer_deadline_at: '2026-12-18T12:00:00',
    });
    mocks.seller = failed;

    renderPage();

    expect(screen.getByText(/tienes hasta el 18 dic.*se libera al vendedor/i)).toBeVisible();
  });
});
