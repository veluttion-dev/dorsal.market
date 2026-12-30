import {
  DISPUTE_IMAGE_MAX,
  DISPUTE_IMAGE_MAX_BYTES,
  DISPUTE_IMAGE_TYPES,
  DISPUTE_MESSAGE_MAX,
} from '@dorsal/schemas';
import type {
  AdminDisputeSummary,
  BuyerTransactionDetail,
  DisputeListFilter,
  DisputeMessage,
  DisputeMessageAuthorRole,
  DisputeStatus,
  DisputeThread,
  MyDisputeItem,
  SellerTransactionDetail,
  TimelineEvent,
  TransactionListItem,
  TransactionStatus,
} from '@dorsal/schemas';
import { http, HttpResponse } from 'msw';
import { currentUserId as currentIdentityUserId } from './identity';
import { type MockTransaction, mockStore } from './store';

// Comodín: en un túnel o en el móvil el navegador llama a `/backend-api` en vez de a localhost:8000.
const BASE = '*';
const SELLER_ID = '33333333-3333-4333-8333-333333333333';

function currentUserId(request: Request) {
  return currentIdentityUserId(request, mockStore.SEED_USER_ID) ?? mockStore.SEED_USER_ID;
}

function displayName(userId: string) {
  const user = mockStore.users.get(userId);
  if (!user) return 'Usuario Demo';
  return [user.first_name, user.last_name].filter(Boolean).join(' ') || user.email;
}

function contact(userId: string) {
  const user = mockStore.users.get(userId);
  return {
    full_name: displayName(userId),
    phone_number: user?.phone_number ?? null,
    whatsapp_number: user?.whatsapp_number ?? null,
    email: user?.email ?? null,
  };
}

function event(key: string, label: string): TimelineEvent {
  return { key, label, completed_at: new Date().toISOString() };
}

function lifecycle(status: TransactionStatus) {
  if (status === 'PENDING_PAYMENT') return 'PENDING_PAYMENT';
  if (status === 'PAYMENT_RECEIVED') return 'DATA_RELEASED';
  if (status === 'TRANSFER_IN_PROGRESS') return 'TRANSFER_IN_PROGRESS';
  if (status === 'TRANSFER_SUBMITTED') return 'VALIDATION_PENDING';
  if (status === 'IN_DISPUTE') return 'DISPUTED';
  if (status === 'RELEASED_TO_SELLER') return 'COMPLETED';
  if (status === 'REFUNDED_TO_BUYER') return 'REFUNDED';
  if (status === 'CANCELLED') return 'CANCELLED';
  return status;
}

function toBuyerDetail(tx: MockTransaction): BuyerTransactionDetail {
  return {
    transaction_id: tx.transaction_id,
    status: tx.status,
    lifecycle_state: tx.lifecycle_state,
    transfer_proof_url: tx.proof_file_url,
    seller_contact: {
      seller_id: tx.seller_id,
      ...contact(tx.seller_id),
    },
    order_summary: {
      dorsal_id: tx.dorsal_id,
      race_name: tx.race_name,
      bib_number: tx.bib_number,
      amount_eur: tx.amount_eur,
    },
    buyer_data_checklist: [],
    timeline: tx.timeline,
    seller_deadline_at: tx.seller_deadline_at,
    buyer_deadline_at: tx.buyer_deadline_at,
  };
}

function toSellerDetail(tx: MockTransaction): SellerTransactionDetail {
  const buyer = mockStore.users.get(tx.buyer_id);
  return {
    transaction_id: tx.transaction_id,
    status: tx.status,
    lifecycle_state: tx.lifecycle_state,
    transfer_proof_url: tx.proof_file_url,
    buyer_contact: {
      buyer_id: tx.buyer_id,
      ...contact(tx.buyer_id),
    },
    buyer_profile: buyer
      ? {
          buyer_id: buyer.id,
          full_name: displayName(buyer.id),
          dni: buyer.dni,
          phone_number: buyer.phone_number,
          whatsapp_number: buyer.whatsapp_number ?? null,
          t_shirt_size: tx.t_shirt_size,
          estimated_time: tx.estimated_time,
          medical_info: buyer.medical_info,
          emergency_contact: tx.emergency_contact,
          gender: buyer.gender,
          age: buyer.age,
          postal_code: buyer.postal_code,
          address: buyer.address,
          club: buyer.club,
          federation_license: buyer.federation_license,
          additional_info: buyer.additional_info,
        }
      : null,
    order_summary: {
      dorsal_id: tx.dorsal_id,
      race_name: tx.race_name,
      bib_number: tx.bib_number,
      amount_eur: tx.amount_eur,
    },
    timeline: tx.timeline,
    seller_deadline_at: tx.seller_deadline_at,
    buyer_deadline_at: tx.buyer_deadline_at,
  };
}

function updateTransaction(
  id: string,
  status: TransactionStatus,
  timelineEvent: TimelineEvent,
  proofFileUrl?: string,
) {
  const tx = mockStore.transactions.get(id);
  if (!tx) return null;
  const updated: MockTransaction = {
    ...tx,
    status,
    lifecycle_state: lifecycle(status),
    proof_file_url: proofFileUrl ?? tx.proof_file_url,
    timeline: [...tx.timeline, timelineEvent],
  };
  mockStore.transactions.set(id, updated);
  return updated;
}

function toListItem(tx: MockTransaction): TransactionListItem {
  return {
    transaction_id: tx.transaction_id,
    race_name: tx.race_name,
    race_date: tx.race_date,
    distance: tx.distance,
    location: tx.location,
    payment_method: tx.payment_method,
    price: tx.amount_eur,
    technical_status: tx.status,
    ui_status: tx.lifecycle_state,
    ui_status_label: tx.lifecycle_state,
  };
}

function paginated(items: TransactionListItem[], url: URL) {
  const limit = Number(url.searchParams.get('limit') || 20);
  const offset = Number(url.searchParams.get('offset') || 0);
  const status = url.searchParams.get('status') || undefined;
  const filtered = status ? items.filter((item) => item.technical_status === status) : items;
  return {
    items: filtered.slice(offset, offset + limit),
    limit,
    offset,
  };
}

type MockDispute = {
  dispute_id: string;
  transaction_id: string;
  opened_by: string;
  reason: string;
  status: DisputeStatus;
  resolution_notes: string | null;
  resolved_at: string | null;
  created_at: string;
  messages: DisputeMessage[];
  assigned_admin_id?: string;
};

// Una disputa por transacción, como la tabla `disputes` del back (clave = transaction_id).
const disputes = new Map<string, MockDispute>();

const OPEN_DISPUTE_STATUSES: readonly DisputeStatus[] = ['open', 'admin_reviewing'];
const DISPUTE_CLOSED_DETAIL = 'La disputa está cerrada y no admite mensajes';
const PARTICIPANT_ONLY_DETAIL = 'Solo el comprador o el vendedor pueden acceder a la disputa';

// Imágenes subidas para el chat (clave → disputa y URL). En el mock la URL es un `data:`
// para que el navegador la pinte sin servidor de ficheros.
type MockDisputeImage = { disputeId: string; url: string };
const disputeImages = new Map<string, MockDisputeImage>();

async function toDataUrl(file: File) {
  const bytes = new Uint8Array(await file.arrayBuffer());
  let binary = '';
  for (let i = 0; i < bytes.length; i += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  }
  return `data:${file.type};base64,${btoa(binary)}`;
}

async function uploadDisputeImage(dispute: MockDispute, request: Request) {
  if (!OPEN_DISPUTE_STATUSES.includes(dispute.status)) {
    return HttpResponse.json({ detail: DISPUTE_CLOSED_DETAIL }, { status: 409 });
  }
  const form = await request.formData().catch(() => null);
  const file = form?.get('file');
  if (!(file instanceof File)) {
    return HttpResponse.json({ detail: 'Falta la imagen en el campo file' }, { status: 422 });
  }
  if (!(DISPUTE_IMAGE_TYPES as readonly string[]).includes(file.type)) {
    return HttpResponse.json(
      { detail: 'Formato de imagen no admitido: usa PNG, JPEG, WEBP o GIF' },
      { status: 415 },
    );
  }
  if (file.size > DISPUTE_IMAGE_MAX_BYTES) {
    return HttpResponse.json({ detail: 'La imagen supera el máximo de 3 MB' }, { status: 413 });
  }
  const imageKey = `disputes/${dispute.dispute_id}/${crypto.randomUUID()}`;
  disputeImages.set(imageKey, { disputeId: dispute.dispute_id, url: await toDataUrl(file) });
  return HttpResponse.json({ image_key: imageKey }, { status: 201 });
}

function disputeById(disputeId: string) {
  return [...disputes.values()].find((dispute) => dispute.dispute_id === disputeId);
}

function participantRole(tx: MockTransaction, userId: string): 'buyer' | 'seller' | null {
  if (tx.buyer_id === userId) return 'buyer';
  // Igual que `GET /me/sales`: el usuario demo actúa también como vendedor.
  if (tx.seller_id === userId || userId === mockStore.SEED_USER_ID) return 'seller';
  return null;
}

function toDisputeThread(
  dispute: MockDispute,
  tx: MockTransaction,
  viewerRole: DisputeMessageAuthorRole,
): DisputeThread {
  return {
    dispute_id: dispute.dispute_id,
    transaction_id: dispute.transaction_id,
    opened_by: dispute.opened_by,
    reason: dispute.reason,
    status: dispute.status,
    resolution_notes: dispute.resolution_notes,
    resolved_at: dispute.resolved_at,
    created_at: dispute.created_at,
    viewer_role: viewerRole,
    can_post: OPEN_DISPUTE_STATUSES.includes(dispute.status),
    transaction: {
      transaction_id: tx.transaction_id,
      status: tx.status,
      amount_eur: tx.amount_eur.toFixed(2),
      dorsal_id: tx.dorsal_id,
      race_name: tx.race_name,
      bib_number: tx.bib_number,
      buyer_id: tx.buyer_id,
      buyer_name: displayName(tx.buyer_id),
      seller_id: tx.seller_id,
      seller_name: displayName(tx.seller_id),
      transfer_proof_url: tx.proof_file_url,
      disputed_at: dispute.created_at,
    },
    messages: dispute.messages,
    // Las partes no saben quién es el administrador.
    assigned_admin_id: viewerRole === 'admin' ? (dispute.assigned_admin_id ?? null) : null,
    assigned_admin_name:
      viewerRole === 'admin' && dispute.assigned_admin_id
        ? displayName(dispute.assigned_admin_id)
        : null,
  };
}

function invalidMessage(detail: string) {
  return HttpResponse.json({ detail }, { status: 422 });
}

function addDisputeMessage(
  dispute: MockDispute,
  authorId: string,
  authorRole: DisputeMessageAuthorRole,
  payload: { body?: unknown; image_keys?: unknown },
) {
  if (!OPEN_DISPUTE_STATUSES.includes(dispute.status)) {
    return HttpResponse.json({ detail: DISPUTE_CLOSED_DETAIL }, { status: 409 });
  }
  const text = typeof payload.body === 'string' ? payload.body.trim() : '';
  if (text.length > DISPUTE_MESSAGE_MAX) {
    return invalidMessage(`El mensaje admite como máximo ${DISPUTE_MESSAGE_MAX} caracteres`);
  }
  const rawKeys = payload.image_keys ?? [];
  if (!Array.isArray(rawKeys) || rawKeys.some((key) => typeof key !== 'string')) {
    return invalidMessage('image_keys debe ser una lista de claves');
  }
  const keys = rawKeys as string[];
  if (keys.length > DISPUTE_IMAGE_MAX) {
    return invalidMessage(`Puedes adjuntar como máximo ${DISPUTE_IMAGE_MAX} imágenes`);
  }
  if (!text && keys.length === 0) {
    return invalidMessage('Escribe un mensaje o adjunta una imagen');
  }
  const images: DisputeMessage['images'] = [];
  for (const key of keys) {
    const image = disputeImages.get(key);
    if (!image || image.disputeId !== dispute.dispute_id) {
      return invalidMessage('Alguna imagen no existe o no pertenece a esta disputa');
    }
    images.push({ key, url: image.url });
  }
  const message: DisputeMessage = {
    id: crypto.randomUUID(),
    author_id: authorId,
    author_role: authorRole,
    author_name: authorRole === 'admin' ? null : displayName(authorId),
    body: text,
    created_at: new Date().toISOString(),
    images,
  };
  disputes.set(dispute.transaction_id, {
    ...dispute,
    messages: [...dispute.messages, message],
  });
  return HttpResponse.json(message, { status: 201 });
}

function notAssigned() {
  return HttpResponse.json(
    { detail: 'Asígnate la disputa antes de actuar en ella' },
    { status: 403 },
  );
}

function matchesFilter(status: DisputeStatus, filter: DisputeListFilter) {
  if (filter === 'all') return true;
  const isOpen = OPEN_DISPUTE_STATUSES.includes(status);
  return filter === 'open' ? isOpen : !isOpen;
}

function pageParams(url: URL) {
  const page = Math.max(1, Number(url.searchParams.get('page') || 1));
  const pageSize = Math.min(100, Math.max(1, Number(url.searchParams.get('page_size') || 20)));
  return { page, pageSize };
}

function paged<T>(items: T[], url: URL) {
  const { page, pageSize } = pageParams(url);
  return {
    items: items.slice((page - 1) * pageSize, page * pageSize),
    total: items.length,
    page,
    page_size: pageSize,
    total_pages: items.length > 0 ? Math.ceil(items.length / pageSize) : 0,
  };
}

function byCreatedAt(a: { created_at: string }, b: { created_at: string }) {
  return a.created_at.localeCompare(b.created_at);
}

function toAdminSummary(dispute: MockDispute): AdminDisputeSummary {
  return {
    dispute_id: dispute.dispute_id,
    transaction_id: dispute.transaction_id,
    opened_by: dispute.opened_by,
    reason: dispute.reason,
    status: dispute.status,
    created_at: dispute.created_at,
    resolved_at: dispute.resolved_at,
    assigned_admin_id: dispute.assigned_admin_id ?? null,
    assigned_admin_name: dispute.assigned_admin_id ? displayName(dispute.assigned_admin_id) : null,
  };
}

export const transactionsHandlers = [
  http.post(`${BASE}/api/v1/sellers/onboard`, ({ request }) => {
    const userId = currentUserId(request);
    const user = userId ? mockStore.users.get(userId) : undefined;
    if (userId && user) mockStore.users.set(userId, { ...user, payouts_status: 'enabled' });
    return HttpResponse.json({
      account_id: 'acct_mock',
      onboarding_url: null,
      charges_enabled: true,
    });
  }),

  http.post(`${BASE}/api/v1/transactions`, async ({ request }) => {
    const body = (await request.json()) as {
      dorsal_id: string;
      runner_data?: {
        estimated_time?: string;
        t_shirt_size?: string;
        emergency_contact?: string;
      };
    };
    const transactionId = crypto.randomUUID();
    const buyerId = currentUserId(request);
    const tx: MockTransaction = {
      transaction_id: transactionId,
      dorsal_id: body.dorsal_id,
      buyer_id: buyerId,
      seller_id: SELLER_ID,
      status: 'PAYMENT_RECEIVED',
      lifecycle_state: 'DATA_RELEASED',
      amount_eur: 45,
      race_name: 'San Silvestre Madrid',
      race_date: '2026-12-31',
      distance: '10k',
      location: 'Madrid',
      bib_number: null,
      payment_method: 'stripe',
      proof_file_url: null,
      estimated_time: body.runner_data?.estimated_time ?? null,
      t_shirt_size: body.runner_data?.t_shirt_size ?? null,
      emergency_contact: body.runner_data?.emergency_contact ?? null,
      timeline: [
        event('payment_held', 'Payment held'),
        event('data_released', 'Buyer data released'),
      ],
      seller_deadline_at: null,
      buyer_deadline_at: null,
      created_at: new Date().toISOString(),
    };
    mockStore.transactions.set(transactionId, tx);
    return HttpResponse.json(
      {
        transaction_id: transactionId,
        payment_client_secret: `pi_mock_${transactionId}_secret_mock`,
        reservation_expires_at: new Date(Date.now() + 15 * 60 * 1000).toISOString(),
      },
      { status: 201 },
    );
  }),

  http.patch(`${BASE}/api/v1/transactions/:id/runner-data`, async ({ params, request }) => {
    const tx = mockStore.transactions.get(params.id as string);
    if (!tx) return HttpResponse.json({ detail: 'not found' }, { status: 404 });
    const data = (await request.json()) as Partial<
      Pick<MockTransaction, 'estimated_time' | 't_shirt_size' | 'emergency_contact'>
    >;
    mockStore.transactions.set(tx.transaction_id, { ...tx, ...data });
    return HttpResponse.json({ processed: true });
  }),

  http.post(`${BASE}/api/v1/transactions/:id/expire-reservation`, ({ params }) => {
    const tx = mockStore.transactions.get(params.id as string);
    if (tx?.status === 'PENDING_PAYMENT') {
      mockStore.transactions.set(params.id as string, {
        ...tx,
        status: 'CANCELLED',
        lifecycle_state: 'CANCELLED',
        timeline: [...tx.timeline, event('reservation_expired', 'Reservation expired')],
      });
    }
    return HttpResponse.json({ processed: true });
  }),

  http.get(`${BASE}/api/v1/transactions/buyer/:id`, ({ params }) => {
    const tx = mockStore.transactions.get(params.id as string);
    if (!tx) return HttpResponse.json({ detail: 'not found' }, { status: 404 });
    return HttpResponse.json(toBuyerDetail(tx));
  }),

  http.get(`${BASE}/api/v1/transactions/seller/:id`, ({ params }) => {
    const tx = mockStore.transactions.get(params.id as string);
    if (!tx) return HttpResponse.json({ detail: 'not found' }, { status: 404 });
    return HttpResponse.json(toSellerDetail(tx));
  }),

  http.post(`${BASE}/api/v1/transactions/:id/proof-upload-url`, async ({ params }) => {
    const id = params.id as string;
    return HttpResponse.json({
      upload_url: `${BASE}/mock-uploads/${id}`,
      file_url: `https://example.com/proofs/${id}.pdf`,
    });
  }),

  http.post(`${BASE}/api/v1/transactions/:id/transfer-in-progress`, ({ params }) => {
    const updated = updateTransaction(
      params.id as string,
      'TRANSFER_IN_PROGRESS',
      event('transfer_in_progress', 'Transfer in progress'),
    );
    if (!updated) return HttpResponse.json({ detail: 'not found' }, { status: 404 });
    return HttpResponse.json({ processed: true });
  }),

  http.post(`${BASE}/api/v1/transactions/:id/upload-proof`, ({ params }) => {
    const proofFileUrl = `https://example.com/proofs/${params.id}.pdf`;
    const updated = updateTransaction(
      params.id as string,
      'TRANSFER_SUBMITTED',
      event('validation_pending', 'Seller proof submitted'),
      proofFileUrl,
    );
    if (!updated) return HttpResponse.json({ detail: 'not found' }, { status: 404 });
    return HttpResponse.json({ processed: true });
  }),

  http.post(`${BASE}/api/v1/transactions/:id/proof`, async ({ params, request }) => {
    const body = (await request.json()) as { proof_file_url: string };
    const updated = updateTransaction(
      params.id as string,
      'TRANSFER_SUBMITTED',
      event('validation_pending', 'Seller proof submitted'),
      body.proof_file_url,
    );
    if (!updated) return HttpResponse.json({ detail: 'not found' }, { status: 404 });
    return HttpResponse.json({ processed: true });
  }),

  http.post(`${BASE}/api/v1/transactions/:id/confirm`, ({ params }) => {
    const updated = updateTransaction(
      params.id as string,
      'RELEASED_TO_SELLER',
      event('completed', 'Funds released to seller'),
    );
    if (!updated) return HttpResponse.json({ detail: 'not found' }, { status: 404 });
    return HttpResponse.json({ processed: true });
  }),

  http.post(`${BASE}/api/v1/transactions/:id/dispute`, async ({ params, request }) => {
    const id = params.id as string;
    const body = (await request.json()) as { reason: string };
    const current = mockStore.transactions.get(id);
    if (!current) return HttpResponse.json({ detail: 'not found' }, { status: 404 });
    if (disputes.has(id)) {
      return HttpResponse.json(
        { detail: `Cannot open dispute: current status is ${current.status}` },
        { status: 409 },
      );
    }
    updateTransaction(id, 'IN_DISPUTE', event('in_dispute', 'Disputa abierta'));
    const dispute: MockDispute = {
      dispute_id: crypto.randomUUID(),
      transaction_id: id,
      opened_by: currentUserId(request),
      reason: body.reason.trim(),
      status: 'open',
      resolution_notes: null,
      resolved_at: null,
      created_at: new Date().toISOString(),
      messages: [],
    };
    disputes.set(id, dispute);
    return HttpResponse.json(
      {
        id: dispute.dispute_id,
        transaction_id: id,
        opened_by: dispute.opened_by,
        reason: dispute.reason,
        status: dispute.status,
        resolution_notes: null,
        created_at: dispute.created_at,
      },
      { status: 201 },
    );
  }),

  http.get(`${BASE}/api/v1/transactions/:id/dispute`, ({ params, request }) => {
    const id = params.id as string;
    const tx = mockStore.transactions.get(id);
    if (!tx) return HttpResponse.json({ detail: 'not found' }, { status: 404 });
    const role = participantRole(tx, currentUserId(request));
    if (!role) return HttpResponse.json({ detail: PARTICIPANT_ONLY_DETAIL }, { status: 403 });
    const dispute = disputes.get(id);
    if (!dispute) {
      return HttpResponse.json({ detail: `No dispute for transaction ${id}` }, { status: 404 });
    }
    return HttpResponse.json(toDisputeThread(dispute, tx, role));
  }),

  http.post(`${BASE}/api/v1/transactions/:id/dispute/messages`, async ({ params, request }) => {
    const id = params.id as string;
    const tx = mockStore.transactions.get(id);
    if (!tx) return HttpResponse.json({ detail: 'not found' }, { status: 404 });
    const userId = currentUserId(request);
    const role = participantRole(tx, userId);
    if (!role) return HttpResponse.json({ detail: PARTICIPANT_ONLY_DETAIL }, { status: 403 });
    const dispute = disputes.get(id);
    if (!dispute) {
      return HttpResponse.json({ detail: `No dispute for transaction ${id}` }, { status: 404 });
    }
    const body = (await request.json()) as { body?: unknown; image_keys?: unknown };
    return addDisputeMessage(dispute, userId, role, body);
  }),

  http.post(`${BASE}/api/v1/transactions/:id/dispute/images`, async ({ params, request }) => {
    const id = params.id as string;
    const tx = mockStore.transactions.get(id);
    if (!tx) return HttpResponse.json({ detail: 'not found' }, { status: 404 });
    if (!participantRole(tx, currentUserId(request))) {
      return HttpResponse.json({ detail: PARTICIPANT_ONLY_DETAIL }, { status: 403 });
    }
    const dispute = disputes.get(id);
    if (!dispute) {
      return HttpResponse.json({ detail: `No dispute for transaction ${id}` }, { status: 404 });
    }
    return uploadDisputeImage(dispute, request);
  }),

  http.post(`${BASE}/api/v1/transactions/:id/seller-problem-reports`, async ({ request }) => {
    await request.formData();
    return HttpResponse.json({ report_id: crypto.randomUUID(), status: 'open' }, { status: 201 });
  }),

  http.get(`${BASE}/api/v1/me/purchases`, ({ request }) => {
    const userId = currentUserId(request);
    const url = new URL(request.url);
    const items = [...mockStore.transactions.values()]
      .filter((tx) => tx.buyer_id === userId)
      .map((tx) => toListItem(tx));
    return HttpResponse.json(paginated(items, url));
  }),

  http.get(`${BASE}/api/v1/me/sales`, ({ request }) => {
    const userId = currentUserId(request);
    const url = new URL(request.url);
    const items = [...mockStore.transactions.values()]
      .filter((tx) => tx.seller_id === userId || userId === mockStore.SEED_USER_ID)
      .map((tx) => toListItem(tx));
    return HttpResponse.json(paginated(items, url));
  }),

  http.get(`${BASE}/api/v1/me/disputes`, ({ request }) => {
    const userId = currentUserId(request);
    const items: MyDisputeItem[] = [];
    for (const dispute of disputes.values()) {
      const tx = mockStore.transactions.get(dispute.transaction_id);
      const role = tx ? participantRole(tx, userId) : null;
      if (!tx || !role) continue;
      items.push({
        dispute_id: dispute.dispute_id,
        transaction_id: dispute.transaction_id,
        my_role: role,
        status: dispute.status,
        reason: dispute.reason,
        race_name: tx.race_name,
        transaction_status: tx.status,
        created_at: dispute.created_at,
        resolved_at: dispute.resolved_at,
      });
    }
    items.sort((a, b) => byCreatedAt(b, a));
    return HttpResponse.json(paged(items, new URL(request.url)));
  }),

  // Rutas de administración: en el mock vale cualquier usuario autenticado del store.
  // En el mock no hay grupo de Cognito: el único administrador es quien pregunta.
  http.get(`${BASE}/api/v1/admin/admins`, ({ request }) => {
    const id = currentUserId(request);
    return HttpResponse.json([{ id, name: displayName(id) ?? 'Admin' }]);
  }),

  http.post(`${BASE}/api/v1/admin/disputes/:disputeId/assignee`, async ({ params, request }) => {
    const dispute = disputeById(params.disputeId as string);
    if (!dispute) {
      return HttpResponse.json({ detail: 'Dispute not found' }, { status: 404 });
    }
    const body = (await request.json()) as { admin_id: string; expected_admin_id: string | null };
    if (
      !OPEN_DISPUTE_STATUSES.includes(dispute.status) ||
      (dispute.assigned_admin_id ?? null) !== body.expected_admin_id
    ) {
      return HttpResponse.json({ detail: 'La asignación ha cambiado' }, { status: 409 });
    }
    disputes.set(dispute.transaction_id, {
      ...dispute,
      status: 'admin_reviewing',
      assigned_admin_id: body.admin_id,
    });
    return new HttpResponse(null, { status: 204 });
  }),

  http.get(`${BASE}/api/v1/admin/disputes`, ({ request }) => {
    const url = new URL(request.url);
    const raw = url.searchParams.get('status') ?? 'open';
    if (raw !== 'open' && raw !== 'resolved' && raw !== 'all') {
      return HttpResponse.json(
        {
          detail: [
            {
              loc: ['query', 'status'],
              msg: "Input should be 'open', 'resolved' or 'all'",
              type: 'enum',
            },
          ],
        },
        { status: 422 },
      );
    }
    const filter: DisputeListFilter = raw;
    const items = [...disputes.values()]
      .filter((dispute) => mockStore.transactions.has(dispute.transaction_id))
      .filter((dispute) => matchesFilter(dispute.status, filter))
      .filter(
        (dispute) =>
          url.searchParams.get('mine') !== 'true' ||
          dispute.assigned_admin_id === currentUserId(request),
      )
      .sort((a, b) => (filter === 'open' ? byCreatedAt(a, b) : byCreatedAt(b, a)))
      .map(toAdminSummary);
    return HttpResponse.json(paged(items, url));
  }),

  http.get(`${BASE}/api/v1/admin/disputes/:disputeId`, ({ params }) => {
    const dispute = disputeById(params.disputeId as string);
    const tx = dispute ? mockStore.transactions.get(dispute.transaction_id) : undefined;
    if (!dispute || !tx) {
      return HttpResponse.json({ detail: 'Dispute not found' }, { status: 404 });
    }
    return HttpResponse.json(toDisputeThread(dispute, tx, 'admin'));
  }),

  http.post(`${BASE}/api/v1/admin/disputes/:disputeId/messages`, async ({ params, request }) => {
    const dispute = disputeById(params.disputeId as string);
    if (!dispute || !mockStore.transactions.has(dispute.transaction_id)) {
      return HttpResponse.json({ detail: 'Dispute not found' }, { status: 404 });
    }
    const body = (await request.json()) as { body?: unknown; image_keys?: unknown };
    if (dispute.assigned_admin_id !== currentUserId(request)) return notAssigned();
    return addDisputeMessage(dispute, currentUserId(request), 'admin', body);
  }),

  http.post(`${BASE}/api/v1/admin/disputes/:disputeId/images`, async ({ params, request }) => {
    const dispute = disputeById(params.disputeId as string);
    if (!dispute || !mockStore.transactions.has(dispute.transaction_id)) {
      return HttpResponse.json({ detail: 'Dispute not found' }, { status: 404 });
    }
    if (dispute.assigned_admin_id !== currentUserId(request)) return notAssigned();
    return uploadDisputeImage(dispute, request);
  }),

  http.post(`${BASE}/api/v1/admin/disputes/:disputeId/resolve`, async ({ params, request }) => {
    const dispute = disputeById(params.disputeId as string);
    if (!dispute || !mockStore.transactions.has(dispute.transaction_id)) {
      return HttpResponse.json({ detail: 'Dispute not found' }, { status: 404 });
    }
    if (!OPEN_DISPUTE_STATUSES.includes(dispute.status)) {
      return HttpResponse.json(
        { detail: `Cannot resolve dispute from status ${dispute.status}` },
        { status: 409 },
      );
    }
    if (dispute.assigned_admin_id !== currentUserId(request)) return notAssigned();
    const body = (await request.json()) as { resolution?: unknown; notes?: unknown };
    if (body.resolution !== 'buyer' && body.resolution !== 'seller') {
      return HttpResponse.json(
        { detail: `Invalid dispute resolution: ${String(body.resolution)}` },
        { status: 422 },
      );
    }
    const notes = typeof body.notes === 'string' && body.notes.trim() ? body.notes.trim() : null;
    const favoursBuyer = body.resolution === 'buyer';
    disputes.set(dispute.transaction_id, {
      ...dispute,
      status: favoursBuyer ? 'resolved_buyer' : 'resolved_seller',
      resolution_notes: notes,
      resolved_at: new Date().toISOString(),
    });
    updateTransaction(
      dispute.transaction_id,
      favoursBuyer ? 'REFUNDED_TO_BUYER' : 'RELEASED_TO_SELLER',
      favoursBuyer
        ? event('refunded', 'Comprador reembolsado')
        : event('completed', 'Fondos liberados al vendedor'),
    );
    return new HttpResponse(null, { status: 204 });
  }),
];
