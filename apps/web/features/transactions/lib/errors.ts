import { STATUS_LABEL } from '@/features/transactions/lib/labels';
import { ApiError, ForbiddenError, NetworkError } from '@dorsal/api-client';
import type { TransactionStatus } from '@dorsal/schemas';

// Elemento de la lista `detail` de un 422 de validación de FastAPI/Pydantic.
type FastApiValidationItem = {
  loc?: unknown;
  msg?: unknown;
  type?: unknown;
  ctx?: Record<string, unknown>;
};

type KnownDetail = {
  pattern: RegExp;
  message: (match: RegExpMatchArray) => string;
};

// Nombres en español de los campos que el back valida en los flujos de transacción.
const FIELD_LABEL: Record<string, string> = {
  reason: 'Motivo',
  message: 'Mensaje',
  body: 'Mensaje',
  comment: 'Comentario',
  rating: 'Valoración',
  category: 'Categoría',
  notes: 'Notas',
  resolution: 'Resolución',
  phone_number: 'Teléfono',
  emergency_contact: 'Contacto de emergencia',
  estimated_time: 'Tiempo estimado',
  t_shirt_size: 'Talla de camiseta',
  bib_number: 'Número de dorsal',
  race_date: 'Fecha de la carrera',
  price: 'Precio',
  email: 'Email',
  dni: 'DNI',
  age: 'Edad',
};

function statusLabel(raw: string): string {
  const value = raw.trim().split('.').pop() ?? raw;
  return STATUS_LABEL[value as TransactionStatus] ?? value;
}

// Detalles conocidos del back (en inglés) con su traducción. El estado que el back
// incluye en el texto se traduce con `STATUS_LABEL`.
const KNOWN_DETAILS: KnownDetail[] = [
  {
    pattern: /^Cannot open dispute: current status is (.+)$/,
    message: (m) =>
      `Solo puedes abrir una disputa cuando el vendedor haya enviado la prueba del cambio. Estado actual: ${statusLabel(m[1] ?? '')}.`,
  },
  {
    pattern: /^Cannot confirm transfer$/,
    message: () => 'Solo puedes confirmar el cambio cuando el vendedor haya enviado la prueba.',
  },
  {
    pattern: /^Cannot (start transfer|submit transfer): current status is (.+)$/,
    message: (m) =>
      `No se puede continuar con el cambio en el estado actual (${statusLabel(m[2] ?? '')}).`,
  },
  {
    pattern: /^Cannot upload proof: transaction status is (.+)$/,
    message: (m) => `No se puede subir la prueba en el estado actual (${statusLabel(m[1] ?? '')}).`,
  },
  {
    pattern: /^Cannot cancel: current status is (.+)$/,
    message: (m) => `La reserva ya no se puede cancelar (${statusLabel(m[1] ?? '')}).`,
  },
  {
    pattern: /^Cannot report seller problem from status (.+)$/,
    message: (m) =>
      `No se puede enviar un reporte en el estado actual (${statusLabel(m[1] ?? '')}).`,
  },
  {
    pattern: /^Transaction \S+ already has an active seller problem report$/,
    message: () => 'Ya tienes un reporte abierto para esta operación.',
  },
  {
    pattern: /^Checkout runner data can only be updated before payment$/,
    message: () => 'Los datos del corredor solo se pueden cambiar antes del pago.',
  },
  {
    pattern: /^Only the buyer can open a dispute$/,
    message: () => 'Solo el comprador puede abrir una disputa.',
  },
  {
    pattern: /^Only the buyer can confirm the transfer$/,
    message: () => 'Solo el comprador puede confirmar el cambio.',
  },
  {
    pattern: /^Only the buyer can (access|expire|update)\b.*$/,
    message: () => 'Esta acción solo la puede hacer el comprador de la operación.',
  },
  {
    pattern: /^Only the seller can .+$/,
    message: () => 'Esta acción solo la puede hacer el vendedor de la operación.',
  },
  {
    pattern: /^(Transaction|Dorsal) \S+ not found$/,
    message: (m) =>
      m[1] === 'Dorsal' ? 'No hemos encontrado el dorsal.' : 'No hemos encontrado la operación.',
  },
  {
    pattern: /^No dispute for transaction \S+$/,
    message: () => 'Esta operación no tiene ninguna disputa.',
  },
  {
    pattern: /^Dorsal \S+ is not available \(status: .+\)$/,
    message: () => 'Este dorsal ya no está disponible.',
  },
  {
    pattern: /^Buyer cannot purchase their own dorsal$/,
    message: () => 'No puedes comprar tu propio dorsal.',
  },
  {
    pattern: /^Seller must complete Payment onboarding before their listings can be purchased$/,
    message: () =>
      'El vendedor aún no ha completado el alta de cobros; no se puede comprar todavía.',
  },
  {
    pattern: /^Transaction \S+ is not reviewable$/,
    message: () => 'Solo puedes valorar operaciones finalizadas.',
  },
  {
    pattern: /^Review comment must not be blank$/,
    message: () => 'El comentario no puede estar vacío.',
  },
  {
    pattern: /^Rating must be an integer between 1 and 5$/,
    message: () => 'La valoración debe estar entre 1 y 5.',
  },
  {
    pattern: /^(emergency_contact|estimated_time|t_shirt_size) is required for this dorsal$/,
    message: (m) => `${FIELD_LABEL[m[1] ?? ''] ?? m[1]} es obligatorio para este dorsal.`,
  },
  {
    pattern: /^estimated_time must use HH:MM:SS$/,
    message: () => 'El tiempo estimado debe tener el formato HH:MM:SS.',
  },
  {
    pattern: /^(Attachment|Transfer proof) cannot exceed 10MB$/,
    message: () => 'El archivo no puede superar los 10 MB.',
  },
  {
    pattern: /^At most (\d+) attachments are allowed$/,
    message: (m) => `Puedes adjuntar como máximo ${m[1]} archivos.`,
  },
  {
    pattern: /^Content type .*not allowed/,
    message: () => 'Tipo de archivo no permitido. Usa JPG, PNG, WEBP o PDF.',
  },
  {
    pattern: /^Internal server error$/,
    message: () => 'Error interno del servidor. Inténtalo de nuevo en unos minutos.',
  },
];

function translateDetail(detail: string): string {
  for (const known of KNOWN_DETAILS) {
    const match = detail.match(known.pattern);
    if (match) return known.message(match);
  }
  return detail;
}

function fieldName(loc: unknown): string | null {
  if (!Array.isArray(loc)) return null;
  const [first, ...rest] = loc;
  const parts = first === 'body' || first === 'query' || first === 'path' ? rest : loc;
  const last = parts[parts.length - 1];
  if (typeof last !== 'string') return null;
  return FIELD_LABEL[last] ?? last;
}

function validationItemMessage(item: FastApiValidationItem): string {
  const ctx = item.ctx ?? {};
  switch (item.type) {
    case 'missing':
      return 'es obligatorio';
    case 'string_too_short':
      return `debe tener al menos ${String(ctx.min_length)} caracteres`;
    case 'string_too_long':
      return `debe tener como máximo ${String(ctx.max_length)} caracteres`;
    case 'string_pattern_mismatch':
      return 'tiene un formato no válido';
    case 'greater_than_equal':
      return `debe ser mayor o igual que ${String(ctx.ge)}`;
    case 'less_than_equal':
      return `debe ser menor o igual que ${String(ctx.le)}`;
    case 'enum':
    case 'literal_error':
      return 'tiene un valor no permitido';
    case 'value_error': {
      const msg = typeof item.msg === 'string' ? item.msg.replace(/^Value error, /, '') : '';
      return msg ? translateDetail(msg) : 'no es válido';
    }
    default:
      return 'no es válido';
  }
}

function validationListToMessage(items: unknown[]): string | null {
  const lines = items
    .filter((item): item is FastApiValidationItem => Boolean(item) && typeof item === 'object')
    .map((item) => {
      const field = fieldName(item.loc);
      const message = validationItemMessage(item);
      return field ? `${field}: ${message}` : message;
    });
  if (lines.length === 0) return null;
  return `Revisa los datos: ${lines.join('; ')}.`;
}

function rawDetail(detail: unknown): unknown {
  if (detail && typeof detail === 'object' && 'detail' in detail) {
    return (detail as { detail?: unknown }).detail;
  }
  return detail;
}

function detailToMessage(detail: unknown): string | null {
  const value = rawDetail(detail);
  if (typeof value === 'string') return translateDetail(value);
  if (Array.isArray(value)) return validationListToMessage(value);
  return null;
}

function statusToMessage(status: number): string {
  if (status === 401) return 'Tu sesión ha caducado. Vuelve a iniciar sesión.';
  if (status === 403) return 'No tienes permiso para hacer esta operación.';
  if (status === 404) return 'No hemos encontrado lo que buscas.';
  if (status === 409) return 'La operación no es posible en el estado actual.';
  if (status === 422) return 'Revisa los datos del formulario.';
  if (status >= 500) return 'Error del servidor. Inténtalo de nuevo en unos minutos.';
  return `No se pudo completar la operación (${status}).`;
}

export function getTransactionErrorMessage(error: unknown) {
  if (error instanceof NetworkError) {
    return 'No se pudo conectar con el modulo de transacciones. Revisa que el backend este levantado o usa el modo mock.';
  }
  if (error instanceof ApiError) {
    return detailToMessage(error.detail) ?? statusToMessage(error.status);
  }
  return 'No se pudo completar la operacion. Intentalo de nuevo en unos minutos.';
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
