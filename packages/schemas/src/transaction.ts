import { z } from 'zod';
import { IsoDateTime, Pagination, PhoneNumber, RACE_TIME_REGEX, Uuid } from './common';
import { ShirtSize } from './user';

// Canonical Transaction status set returned by the backend (Transaction bounded
// context). Single source of truth — the legacy lowercase aliases were removed
// (issue #7) once Catalog/Transaction shipped real uppercase contracts.
export const TransactionStatus = z.enum([
  'PENDING_PAYMENT',
  'PAYMENT_RECEIVED',
  'TRANSFER_IN_PROGRESS',
  'TRANSFER_SUBMITTED',
  'IN_DISPUTE',
  'RELEASED_TO_SELLER',
  'REFUNDED_TO_BUYER',
  'CANCELLED',
]);
export type TransactionStatus = z.infer<typeof TransactionStatus>;

export const TimelineEventType = z.enum([
  'reservation_created',
  'payment_succeeded',
  'transfer_in_progress',
  'proof_submitted',
  'transfer_confirmed',
  'funds_released',
  'dispute_opened',
  'dispute_resolved',
  'refunded',
]);
export type TimelineEventType = z.infer<typeof TimelineEventType>;

export const TimelineEvent = z.object({
  type: TimelineEventType,
  at: IsoDateTime,
  actor: z.enum(['buyer', 'seller', 'system', 'admin']).nullable().optional(),
  metadata: z.record(z.unknown()).nullable().optional(),
});
export const BackendTimelineEvent = z.object({
  key: z.string(),
  label: z.string(),
  completed_at: IsoDateTime.nullable(),
});
export type TimelineEvent = z.infer<typeof TimelineEvent> | z.infer<typeof BackendTimelineEvent>;

export const TimelineStepKey = z.enum([
  'payment_held',
  'data_sent',
  'change_in_progress',
  'change_confirmed',
  'released',
]);
export const TimelineStep = z.object({
  step: TimelineStepKey,
  completed: z.boolean(),
  completed_at: IsoDateTime.nullable(),
});
export type TimelineStep = z.infer<typeof TimelineStep>;

const Contact = z.object({
  full_name: z.string().nullable(),
  phone_number: z.string().nullable(),
  whatsapp_number: z.string().nullable().default(null),
  email: z.string().nullable(),
});

export const SellerContact = Contact.extend({
  seller_id: Uuid,
});
export type SellerContact = z.infer<typeof SellerContact>;

export const BuyerContact = Contact.extend({
  buyer_id: Uuid,
});
export type BuyerContact = z.infer<typeof BuyerContact>;

export const BuyerTransferProfile = z.object({
  buyer_id: Uuid,
  full_name: z.string().nullable(),
  dni: z.string().nullable(),
  phone_number: z.string().nullable(),
  whatsapp_number: z.string().nullable().default(null),
  t_shirt_size: z.string().nullable(),
  estimated_time: z.string().nullable(),
  medical_info: z.string().nullable(),
  emergency_contact: z.string().nullable(),
  gender: z.string().nullable().default(null),
  age: z.number().int().nullable().default(null),
  postal_code: z.string().nullable().default(null),
  address: z.string().nullable().default(null),
  club: z.string().nullable().default(null),
  federation_license: z.string().nullable().default(null),
  additional_info: z.string().nullable().default(null),
});
export type BuyerTransferProfile = z.infer<typeof BuyerTransferProfile>;

export const OrderSummary = z.object({
  dorsal_id: Uuid,
  race_name: z.string().nullable(),
  bib_number: z.string().nullable(),
  amount_eur: z.coerce.number().nonnegative(),
});
export type OrderSummary = z.infer<typeof OrderSummary>;

const BackendDetailBase = z.object({
  transaction_id: Uuid,
  status: TransactionStatus,
  lifecycle_state: z.string().optional(),
  transfer_proof_url: z.string().nullable().default(null),
  order_summary: OrderSummary,
  timeline: z.array(z.union([TimelineEvent, BackendTimelineEvent])),
  seller_deadline_at: IsoDateTime.nullable(),
  buyer_deadline_at: IsoDateTime.nullable(),
});

export const BuyerTransactionDetail = BackendDetailBase.extend({
  seller_contact: SellerContact,
  buyer_data_checklist: z.array(z.record(z.unknown())),
}).transform((value) => ({
  ...value,
  lifecycle_state: value.lifecycle_state ?? value.status,
}));
export type BuyerTransactionDetail = z.infer<typeof BuyerTransactionDetail>;

export const SellerTransactionDetail = BackendDetailBase.extend({
  buyer_contact: BuyerContact,
  buyer_profile: BuyerTransferProfile.nullable(),
}).transform((value) => ({
  ...value,
  lifecycle_state: value.lifecycle_state ?? value.status,
}));
export type SellerTransactionDetail = z.infer<typeof SellerTransactionDetail>;

export const Transaction = z.union([BuyerTransactionDetail, SellerTransactionDetail]);
export type Transaction = z.infer<typeof Transaction>;

export const ReserveListingResponse = z.object({
  transaction_id: Uuid,
  payment_client_secret: z.string(),
  reservation_expires_at: IsoDateTime,
});
export type ReserveListingResponse = z.infer<typeof ReserveListingResponse>;

export const RunnerDataInput = z.object({
  estimated_time: z.string().regex(RACE_TIME_REGEX).optional(),
  t_shirt_size: ShirtSize.optional(),
  emergency_contact: PhoneNumber.optional(),
});
export type RunnerDataInput = z.infer<typeof RunnerDataInput>;

export const SellerOnboardingResponse = z.object({
  account_id: z.string(),
  onboarding_url: z.string().url().nullable(),
  charges_enabled: z.boolean(),
});
export type SellerOnboardingResponse = z.infer<typeof SellerOnboardingResponse>;

export const ProofUploadUrlResponse = z.object({
  upload_url: z.string().url(),
  file_url: z.string(),
  upload_method: z.enum(['PUT', 'POST']).optional(),
  fields: z.record(z.string()).optional(),
});
export type ProofUploadUrlResponse = z.infer<typeof ProofUploadUrlResponse>;

export const DisputeStatus = z.enum([
  'open',
  'admin_reviewing',
  'resolved_seller',
  'resolved_buyer',
  'auto_resolved',
]);
export type DisputeStatus = z.infer<typeof DisputeStatus>;

export const Dispute = z.object({
  id: Uuid,
  transaction_id: Uuid,
  opened_by: Uuid,
  reason: z.string(),
  status: DisputeStatus,
  resolution_notes: z.string().nullable(),
  created_at: IsoDateTime,
});
export type Dispute = z.infer<typeof Dispute>;

// Limites de `OpenDisputeRequestSchema.reason` del back.
export const DISPUTE_REASON_MIN = 10;
export const DISPUTE_REASON_MAX = 1000;

export const OpenDisputeInput = z.object({
  reason: z
    .string()
    .trim()
    .min(DISPUTE_REASON_MIN, `Explica el problema con al menos ${DISPUTE_REASON_MIN} caracteres`)
    .max(DISPUTE_REASON_MAX, `El motivo admite como máximo ${DISPUTE_REASON_MAX} caracteres`),
});
export type OpenDisputeInput = z.infer<typeof OpenDisputeInput>;

export const DisputeMessageAuthorRole = z.enum(['buyer', 'seller', 'admin']);
export type DisputeMessageAuthorRole = z.infer<typeof DisputeMessageAuthorRole>;

// Imágenes de los mensajes del chat de disputa: se suben antes del mensaje
// (`POST .../dispute/images`, multipart `file`) y el mensaje las referencia por clave.
export const DISPUTE_IMAGE_MAX = 3;
export const DISPUTE_IMAGE_MAX_BYTES = 3 * 1024 * 1024;
export const DISPUTE_IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/gif'] as const;

export const DisputeImageUpload = z.object({ image_key: z.string().min(1) });
export type DisputeImageUpload = z.infer<typeof DisputeImageUpload>;

export const DisputeMessageImage = z.object({ key: z.string(), url: z.string() });
export type DisputeMessageImage = z.infer<typeof DisputeMessageImage>;

export const DisputeMessage = z.object({
  id: Uuid,
  author_id: Uuid,
  author_role: DisputeMessageAuthorRole,
  author_name: z.string().nullable(),
  body: z.string(),
  created_at: IsoDateTime,
  // Las respuestas anteriores a las imágenes no traen el campo.
  images: z.array(DisputeMessageImage).default([]),
});
export type DisputeMessage = z.infer<typeof DisputeMessage>;

export const DisputeThreadTransaction = z.object({
  transaction_id: Uuid,
  status: TransactionStatus,
  amount_eur: z.string(),
  dorsal_id: Uuid,
  race_name: z.string().nullable(),
  bib_number: z.string().nullable(),
  buyer_id: Uuid,
  buyer_name: z.string().nullable(),
  seller_id: Uuid,
  seller_name: z.string().nullable(),
  transfer_proof_url: z.string().nullable(),
  disputed_at: IsoDateTime.nullable(),
});
export type DisputeThreadTransaction = z.infer<typeof DisputeThreadTransaction>;

// `reason` y `resolution_notes` no llegan como mensajes: el front pinta el motivo como
// primer mensaje del comprador y las notas como cierre del administrador.
export const DisputeThread = z.object({
  dispute_id: Uuid,
  transaction_id: Uuid,
  opened_by: Uuid,
  reason: z.string(),
  status: DisputeStatus,
  resolution_notes: z.string().nullable(),
  resolved_at: IsoDateTime.nullable(),
  created_at: IsoDateTime,
  viewer_role: DisputeMessageAuthorRole,
  can_post: z.boolean(),
  transaction: DisputeThreadTransaction,
  messages: z.array(DisputeMessage),
  // Solo llega con valor a los administradores.
  assigned_admin_id: Uuid.nullable().default(null),
  assigned_admin_name: z.string().nullable().default(null),
});
export type DisputeThread = z.infer<typeof DisputeThread>;

export const MyDisputeRole = z.enum(['buyer', 'seller']);
export type MyDisputeRole = z.infer<typeof MyDisputeRole>;

export const MyDisputeItem = z.object({
  dispute_id: Uuid,
  transaction_id: Uuid,
  my_role: MyDisputeRole,
  status: DisputeStatus,
  reason: z.string(),
  race_name: z.string().nullable(),
  transaction_status: TransactionStatus,
  created_at: IsoDateTime,
  resolved_at: IsoDateTime.nullable(),
});
export type MyDisputeItem = z.infer<typeof MyDisputeItem>;

export const MyDisputePage = Pagination.extend({ items: z.array(MyDisputeItem) });
export type MyDisputePage = z.infer<typeof MyDisputePage>;

// `open` = open + admin_reviewing; `resolved` = resolved_* + auto_resolved.
export const DisputeListFilter = z.enum(['open', 'resolved', 'all']);
export type DisputeListFilter = z.infer<typeof DisputeListFilter>;

export const AdminDisputeSummary = z.object({
  dispute_id: Uuid,
  transaction_id: Uuid,
  opened_by: Uuid,
  reason: z.string(),
  status: DisputeStatus,
  created_at: IsoDateTime,
  resolved_at: IsoDateTime.nullable().default(null),
  assigned_admin_id: Uuid.nullable().default(null),
  assigned_admin_name: z.string().nullable().default(null),
});
export type AdminDisputeSummary = z.infer<typeof AdminDisputeSummary>;

export const AdminAccount = z.object({ id: Uuid, name: z.string() });
export type AdminAccount = z.infer<typeof AdminAccount>;

// `expected_admin_id` es quien se veía al asignar: evita que dos administradores se pisen.
export const AssignDisputeInput = z.object({
  admin_id: Uuid,
  expected_admin_id: Uuid.nullable(),
});
export type AssignDisputeInput = z.infer<typeof AssignDisputeInput>;

export const AdminDisputePage = Pagination.extend({ items: z.array(AdminDisputeSummary) });
export type AdminDisputePage = z.infer<typeof AdminDisputePage>;

export const DISPUTE_MESSAGE_MAX = 2000;

// El texto puede ir vacío si el mensaje lleva al menos una imagen.
export const PostDisputeMessageInput = z
  .object({
    body: z
      .string()
      .trim()
      .max(DISPUTE_MESSAGE_MAX, `El mensaje admite como máximo ${DISPUTE_MESSAGE_MAX} caracteres`),
    image_keys: z
      .array(z.string().min(1))
      .max(DISPUTE_IMAGE_MAX, `Puedes adjuntar como máximo ${DISPUTE_IMAGE_MAX} imágenes`)
      .default([]),
  })
  .refine((input) => input.body.length > 0 || input.image_keys.length > 0, {
    message: 'Escribe un mensaje o adjunta una imagen',
    path: ['body'],
  });
// Tipo de entrada: `image_keys` es opcional (se envía `[]` si falta).
export type PostDisputeMessageInput = z.input<typeof PostDisputeMessageInput>;

export const DisputeResolution = z.enum(['buyer', 'seller']);
export type DisputeResolution = z.infer<typeof DisputeResolution>;

// El back acepta notas opcionales de 1 a 2000 caracteres; el front las exige.
export const DISPUTE_RESOLUTION_NOTES_MIN = 10;
export const DISPUTE_RESOLUTION_NOTES_MAX = 2000;

export const ResolveDisputeInput = z.object({
  resolution: DisputeResolution,
  notes: z
    .string()
    .trim()
    .min(
      DISPUTE_RESOLUTION_NOTES_MIN,
      `Explica la decisión con al menos ${DISPUTE_RESOLUTION_NOTES_MIN} caracteres`,
    )
    .max(
      DISPUTE_RESOLUTION_NOTES_MAX,
      `Las notas admiten como máximo ${DISPUTE_RESOLUTION_NOTES_MAX} caracteres`,
    ),
});
export type ResolveDisputeInput = z.infer<typeof ResolveDisputeInput>;

export const SellerProblemCategory = z.enum([
  'buyer_data_issue',
  'race_rejected_transfer',
  'payment_or_payout_issue',
  'other',
]);
export type SellerProblemCategory = z.infer<typeof SellerProblemCategory>;

export const SellerProblemReportStatus = z.enum(['open', 'in_review', 'resolved']);
export type SellerProblemReportStatus = z.infer<typeof SellerProblemReportStatus>;

export const SELLER_PROBLEM_MESSAGE_MIN = 10;
export const SELLER_PROBLEM_MESSAGE_MAX = 1000;

export const SellerProblemReport = z.object({
  id: Uuid,
  transaction_id: Uuid,
  seller_id: Uuid,
  category: SellerProblemCategory,
  message: z.string(),
  attachments: z.array(z.string().url()).default([]),
  status: SellerProblemReportStatus,
  resolution_notes: z.string().nullable(),
  created_at: IsoDateTime,
});
export type SellerProblemReport = z.infer<typeof SellerProblemReport>;

export const SellerProblemReportCreated = z.object({
  report_id: Uuid,
  status: SellerProblemReportStatus,
});
export type SellerProblemReportCreated = z.infer<typeof SellerProblemReportCreated>;

export const TransactionListItem = z.object({
  transaction_id: Uuid,
  race_name: z.string().nullable(),
  race_date: z.string().nullable(),
  distance: z.string().nullable(),
  location: z.string().nullable(),
  payment_method: z.string(),
  price: z.coerce.number().nonnegative(),
  technical_status: z.string(),
  ui_status: z.string(),
  ui_status_label: z.string(),
});
export type TransactionListItem = z.infer<typeof TransactionListItem>;

export const TransactionListResponse = z.object({
  items: z.array(TransactionListItem),
  limit: z.number().int().positive(),
  offset: z.number().int().nonnegative(),
});
export type TransactionListResponse = z.infer<typeof TransactionListResponse>;
