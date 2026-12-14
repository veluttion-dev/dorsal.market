import { ApiError, ForbiddenError, NetworkError } from '@dorsal/api-client';
import { TransactionStatus } from '@dorsal/schemas';

// Elemento de la lista `detail` de un 422 de validación de FastAPI/Pydantic.
type FastApiValidationItem = {
  loc?: unknown;
  msg?: unknown;
  type?: unknown;
  ctx?: Record<string, unknown>;
};

/** Traductor raíz (`useTranslations()`): las claves llevan su espacio de nombres. */
export type Translate = (key: string, values?: Record<string, string | number>) => string;

type KnownDetail = {
  pattern: RegExp;
  message: (match: RegExpMatchArray, t: Translate) => string;
};

const FIELDS = [
  'reason',
  'message',
  'body',
  'comment',
  'rating',
  'category',
  'notes',
  'resolution',
  'phone_number',
  'emergency_contact',
  'estimated_time',
  't_shirt_size',
  'bib_number',
  'race_date',
  'price',
  'email',
  'dni',
  'age',
];

function statusLabel(raw: string, t: Translate): string {
  const value = raw.trim().split('.').pop() ?? raw;
  return TransactionStatus.safeParse(value).success ? t(`status_label.${value}`) : value;
}

function fieldLabel(name: string, t: Translate): string {
  return FIELDS.includes(name) ? t(`errors.field.${name}`) : name;
}

// Detalles conocidos del back (en inglés) con su traducción, incluido el estado que
// el back mete en el texto.
const KNOWN_DETAILS: KnownDetail[] = [
  {
    pattern: /^Cannot open dispute: current status is (.+)$/,
    message: (m, t) =>
      t('errors.known.dispute_needs_proof', { status: statusLabel(m[1] ?? '', t) }),
  },
  {
    pattern: /^Cannot confirm transfer$/,
    message: (_, t) => t('errors.known.confirm_needs_proof'),
  },
  {
    pattern: /^Cannot (start transfer|submit transfer): current status is (.+)$/,
    message: (m, t) => t('errors.known.transfer_state', { status: statusLabel(m[2] ?? '', t) }),
  },
  {
    pattern: /^Cannot upload proof: transaction status is (.+)$/,
    message: (m, t) => t('errors.known.proof_state', { status: statusLabel(m[1] ?? '', t) }),
  },
  {
    pattern: /^Cannot cancel: current status is (.+)$/,
    message: (m, t) => t('errors.known.cancel_state', { status: statusLabel(m[1] ?? '', t) }),
  },
  {
    pattern: /^Cannot report seller problem from status (.+)$/,
    message: (m, t) => t('errors.known.report_state', { status: statusLabel(m[1] ?? '', t) }),
  },
  {
    pattern: /^Transaction \S+ already has an active seller problem report$/,
    message: (_, t) => t('errors.known.report_open'),
  },
  {
    pattern: /^Checkout runner data can only be updated before payment$/,
    message: (_, t) => t('errors.known.runner_data_locked'),
  },
  {
    pattern: /^Only the buyer can open a dispute$/,
    message: (_, t) => t('errors.known.only_buyer_dispute'),
  },
  {
    pattern: /^Only the buyer can confirm the transfer$/,
    message: (_, t) => t('errors.known.only_buyer_confirm'),
  },
  {
    pattern: /^Only the buyer can (access|expire|update)\b.*$/,
    message: (_, t) => t('errors.known.only_buyer'),
  },
  {
    pattern: /^Only the seller can .+$/,
    message: (_, t) => t('errors.known.only_seller'),
  },
  {
    pattern: /^(Transaction|Dorsal) \S+ not found$/,
    message: (m, t) => t(`errors.known.${m[1] === 'Dorsal' ? 'dorsal' : 'transaction'}_not_found`),
  },
  {
    pattern: /^No dispute for transaction \S+$/,
    message: (_, t) => t('errors.known.no_dispute'),
  },
  {
    pattern: /^Dorsal \S+ is not available \(status: .+\)$/,
    message: (_, t) => t('errors.known.dorsal_unavailable'),
  },
  {
    pattern: /^Buyer cannot purchase their own dorsal$/,
    message: (_, t) => t('errors.known.own_dorsal'),
  },
  {
    pattern: /^Seller must complete Payment onboarding before their listings can be purchased$/,
    message: (_, t) => t('errors.known.seller_onboarding'),
  },
  {
    pattern: /^Transaction \S+ is not reviewable$/,
    message: (_, t) => t('errors.known.not_reviewable'),
  },
  {
    pattern: /^Review comment must not be blank$/,
    message: (_, t) => t('errors.known.blank_comment'),
  },
  {
    pattern: /^Rating must be an integer between 1 and 5$/,
    message: (_, t) => t('errors.known.rating_range'),
  },
  {
    pattern: /^(emergency_contact|estimated_time|t_shirt_size) is required for this dorsal$/,
    message: (m, t) => t('errors.known.required_for_dorsal', { field: fieldLabel(m[1] ?? '', t) }),
  },
  {
    pattern: /^estimated_time must use HH:MM:SS$/,
    message: (_, t) => t('errors.known.estimated_time_format'),
  },
  {
    pattern: /^(Attachment|Transfer proof) cannot exceed 10MB$/,
    message: (_, t) => t('errors.known.file_too_big'),
  },
  {
    pattern: /^At most (\d+) attachments are allowed$/,
    message: (m, t) => t('errors.known.too_many_files', { max: m[1] ?? '' }),
  },
  {
    pattern: /^Content type .*not allowed/,
    message: (_, t) => t('errors.known.content_type'),
  },
  {
    pattern: /^Internal server error$/,
    message: (_, t) => t('errors.known.internal'),
  },
];

function translateDetail(detail: string, t: Translate): string {
  for (const known of KNOWN_DETAILS) {
    const match = detail.match(known.pattern);
    if (match) return known.message(match, t);
  }
  return detail;
}

function fieldName(loc: unknown, t: Translate): string | null {
  if (!Array.isArray(loc)) return null;
  const [first, ...rest] = loc;
  const parts = first === 'body' || first === 'query' || first === 'path' ? rest : loc;
  const last = parts[parts.length - 1];
  if (typeof last !== 'string') return null;
  return fieldLabel(last, t);
}

function validationItemMessage(item: FastApiValidationItem, t: Translate): string {
  const ctx = item.ctx ?? {};
  const invalid = () => t('errors.invalid');
  switch (item.type) {
    case 'missing':
      return t('errors.missing');
    case 'string_too_short':
      return t('errors.too_short', { min: String(ctx.min_length) });
    case 'string_too_long':
      return t('errors.too_long', { max: String(ctx.max_length) });
    case 'string_pattern_mismatch':
      return t('errors.bad_format');
    case 'greater_than_equal':
      return t('errors.at_least', { min: String(ctx.ge) });
    case 'less_than_equal':
      return t('errors.at_most', { max: String(ctx.le) });
    case 'enum':
    case 'literal_error':
      return t('errors.not_allowed');
    case 'value_error': {
      const msg = typeof item.msg === 'string' ? item.msg.replace(/^Value error, /, '') : '';
      return msg ? translateDetail(msg, t) : invalid();
    }
    default:
      return invalid();
  }
}

function validationListToMessage(items: unknown[], t: Translate): string | null {
  const lines = items
    .filter((item): item is FastApiValidationItem => Boolean(item) && typeof item === 'object')
    .map((item) => {
      const field = fieldName(item.loc, t);
      const message = validationItemMessage(item, t);
      return field ? `${field}: ${message}` : message;
    });
  if (lines.length === 0) return null;
  return t('errors.check_data', { list: lines.join('; ') });
}

function rawDetail(detail: unknown): unknown {
  if (detail && typeof detail === 'object' && 'detail' in detail) {
    return (detail as { detail?: unknown }).detail;
  }
  return detail;
}

function detailToMessage(detail: unknown, t: Translate): string | null {
  const value = rawDetail(detail);
  if (typeof value === 'string') return translateDetail(value, t);
  if (Array.isArray(value)) return validationListToMessage(value, t);
  return null;
}

function statusToMessage(status: number, t: Translate): string {
  if ([401, 403, 404, 409, 422].includes(status)) return t(`errors.http.${status}`);
  if (status >= 500) return t('errors.http.server');
  return t('errors.http.other', { status });
}

export function getTransactionErrorMessage(error: unknown, t: Translate) {
  if (error instanceof NetworkError) return t('errors.network');
  if (error instanceof ApiError) {
    return detailToMessage(error.detail, t) ?? statusToMessage(error.status, t);
  }
  return t('errors.unknown');
}

function rawDetailText(detail: unknown): string {
  const value = rawDetail(detail);
  return typeof value === 'string' ? value.toLowerCase() : '';
}

export function isDorsalUnavailableError(error: unknown) {
  if (!(error instanceof ApiError)) return false;

  const detail = rawDetailText(error.detail);
  return (
    error.status === 409 ||
    detail.includes('not available') ||
    detail.includes('reserved') ||
    detail.includes('reservado')
  );
}

export function isSellerOnboardingRequiredError(error: unknown) {
  if (!(error instanceof ForbiddenError)) return false;

  const detail = rawDetailText(error.detail);
  return detail.includes('onboarding') || detail.includes('connect') || detail.includes('seller');
}
