import {
  ApiError,
  ForbiddenError,
  NetworkError,
  NotFoundError,
  ServerError,
  UnauthorizedError,
  ValidationError,
} from '@dorsal/api-client';
import { describe, expect, it } from 'vitest';
import {
  getTransactionErrorMessage,
  isDorsalUnavailableError,
  isSellerOnboardingRequiredError,
} from '../errors';

const DORSAL_ID = '55555555-5555-4555-8555-555555555555';
const TX_ID = '11111111-1111-4111-8111-111111111111';

describe('getTransactionErrorMessage', () => {
  it('maps network failures to a retryable backend message', () => {
    expect(getTransactionErrorMessage(new NetworkError())).toBe(
      'No se pudo conectar con el modulo de transacciones. Revisa que el backend este levantado o usa el modo mock.',
    );
  });

  it('translates the real unavailable dorsal detail of the backend', () => {
    expect(
      getTransactionErrorMessage(
        new ApiError('HTTP 400', 400, {
          detail: `Dorsal ${DORSAL_ID} is not available (status: reserved)`,
        }),
      ),
    ).toBe('Este dorsal ya no está disponible.');
  });

  it('keeps an unknown backend detail string as is', () => {
    expect(
      getTransactionErrorMessage(new ApiError('HTTP 400', 400, { detail: 'Algo raro pasó' })),
    ).toBe('Algo raro pasó');
  });

  it('falls back to a generic message for unknown errors', () => {
    expect(getTransactionErrorMessage(new Error('boom'))).toBe(
      'No se pudo completar la operacion. Intentalo de nuevo en unos minutos.',
    );
  });

  it.each([
    [
      'Cannot open dispute: current status is PAYMENT_RECEIVED',
      'Solo puedes abrir una disputa cuando el vendedor haya enviado la prueba del cambio. Estado actual: Pago recibido.',
    ],
    [
      'Cannot open dispute: current status is TransactionStatus.IN_DISPUTE',
      'Solo puedes abrir una disputa cuando el vendedor haya enviado la prueba del cambio. Estado actual: Disputa abierta.',
    ],
    [
      'Cannot confirm transfer',
      'Solo puedes confirmar el cambio cuando el vendedor haya enviado la prueba.',
    ],
    [
      'Cannot start transfer: current status is TRANSFER_SUBMITTED',
      'No se puede continuar con el cambio en el estado actual (Prueba enviada).',
    ],
    [
      'Cannot upload proof: transaction status is CANCELLED',
      'No se puede subir la prueba en el estado actual (Cancelada).',
    ],
    [
      'Cannot cancel: current status is RELEASED_TO_SELLER',
      'La reserva ya no se puede cancelar (Fondos liberados).',
    ],
    [
      'Cannot report seller problem from status PENDING_PAYMENT',
      'No se puede enviar un reporte en el estado actual (Pendiente de pago).',
    ],
    [
      `Transaction ${TX_ID} already has an active seller problem report`,
      'Ya tienes un reporte abierto para esta operación.',
    ],
    ['Only the buyer can open a dispute', 'Solo el comprador puede abrir una disputa.'],
    ['Only the buyer can confirm the transfer', 'Solo el comprador puede confirmar el cambio.'],
    [
      'Only the buyer can access this transaction',
      'Esta acción solo la puede hacer el comprador de la operación.',
    ],
    [
      'Only the seller can submit the proof',
      'Esta acción solo la puede hacer el vendedor de la operación.',
    ],
    [`Transaction ${TX_ID} not found`, 'No hemos encontrado la operación.'],
    [`Dorsal ${DORSAL_ID} not found`, 'No hemos encontrado el dorsal.'],
    [`No dispute for transaction ${TX_ID}`, 'Esta operación no tiene ninguna disputa.'],
    ['Buyer cannot purchase their own dorsal', 'No puedes comprar tu propio dorsal.'],
    [`Transaction ${TX_ID} is not reviewable`, 'Solo puedes valorar operaciones finalizadas.'],
    ['Rating must be an integer between 1 and 5', 'La valoración debe estar entre 1 y 5.'],
    [
      'emergency_contact is required for this dorsal',
      'Contacto de emergencia es obligatorio para este dorsal.',
    ],
    ['Transfer proof cannot exceed 10MB', 'El archivo no puede superar los 10 MB.'],
    ['At most 3 attachments are allowed', 'Puedes adjuntar como máximo 3 archivos.'],
    ['Internal server error', 'Error interno del servidor. Inténtalo de nuevo en unos minutos.'],
  ])('translates the backend detail %j', (detail, expected) => {
    expect(getTransactionErrorMessage(new ApiError('HTTP 409', 409, { detail }))).toBe(expected);
  });

  it('lists every field of a FastAPI 422 in Spanish', () => {
    const error = new ValidationError({
      detail: [
        {
          loc: ['body', 'reason'],
          msg: 'String should have at least 10 characters',
          type: 'string_too_short',
          ctx: { min_length: 10 },
        },
        {
          loc: ['body', 'runner_data', 'emergency_contact'],
          msg: "String should match pattern '^\\+?(?:[0-9] ?){8,14}[0-9]$'",
          type: 'string_pattern_mismatch',
          ctx: { pattern: '^\\+?(?:[0-9] ?){8,14}[0-9]$' },
        },
        { loc: ['body', 'bib_number'], msg: 'Field required', type: 'missing' },
        {
          loc: ['body', 'message'],
          msg: 'String should have at most 1000 characters',
          type: 'string_too_long',
          ctx: { max_length: 1000 },
        },
        {
          loc: ['body', 'rating'],
          msg: 'Input should be less than or equal to 5',
          type: 'less_than_equal',
          ctx: { le: 5 },
        },
        {
          loc: ['body', 'age'],
          msg: 'Input should be greater than or equal to 14',
          type: 'greater_than_equal',
          ctx: { ge: 14 },
        },
        {
          loc: ['query', 'status'],
          msg: "Input should be 'open', 'resolved' or 'all'",
          type: 'enum',
        },
      ],
    });

    expect(getTransactionErrorMessage(error)).toBe(
      'Revisa los datos: Motivo: debe tener al menos 10 caracteres; ' +
        'Contacto de emergencia: tiene un formato no válido; ' +
        'Número de dorsal: es obligatorio; ' +
        'Mensaje: debe tener como máximo 1000 caracteres; ' +
        'Valoración: debe ser menor o igual que 5; ' +
        'Edad: debe ser mayor o igual que 14; ' +
        'status: tiene un valor no permitido.',
    );
  });

  // Bug de producción: `fieldName` descarta todas las partes 'body' de `loc`, así que el
  // campo `body` del mensaje de disputa (`loc: ['body', 'body']`) pierde su etiqueta
  // «Mensaje». `it.fails` pasa mientras el bug exista; al arreglarlo, quitar `.fails`.
  it('labels the dispute message field `body` of a 422 as Mensaje', () => {
    const error = new ValidationError({
      detail: [
        {
          loc: ['body', 'body'],
          msg: 'String should have at most 2000 characters',
          type: 'string_too_long',
          ctx: { max_length: 2000 },
        },
      ],
    });

    expect(getTransactionErrorMessage(error)).toBe(
      'Revisa los datos: Mensaje: debe tener como máximo 2000 caracteres.',
    );
  });

  it('translates a value_error message of a 422 and keeps unknown fields', () => {
    const error = new ValidationError({
      detail: [
        {
          loc: ['body', 'race_date'],
          msg: 'Value error, Internal server error',
          type: 'value_error',
        },
        { loc: ['body', 'custom_field'], msg: 'whatever', type: 'json_invalid' },
        { loc: [], msg: 'Value error, ', type: 'value_error' },
      ],
    });

    expect(getTransactionErrorMessage(error)).toBe(
      'Revisa los datos: Fecha de la carrera: Error interno del servidor. Inténtalo de nuevo en unos minutos.; ' +
        'custom_field: no es válido; no es válido.',
    );
  });

  it('falls back to the status message for an empty 422 list', () => {
    expect(getTransactionErrorMessage(new ValidationError({ detail: [] }))).toBe(
      'Revisa los datos del formulario.',
    );
  });

  it.each([
    ['401', new UnauthorizedError(), 'Tu sesión ha caducado. Vuelve a iniciar sesión.'],
    ['403', new ForbiddenError(), 'No tienes permiso para hacer esta operación.'],
    ['404', new NotFoundError(), 'No hemos encontrado lo que buscas.'],
    [
      '409',
      new ApiError('HTTP 409', 409, undefined),
      'La operación no es posible en el estado actual.',
    ],
    ['500', new ServerError(500), 'Error del servidor. Inténtalo de nuevo en unos minutos.'],
    [
      '502',
      new ServerError(502, { foo: 1 }),
      'Error del servidor. Inténtalo de nuevo en unos minutos.',
    ],
    ['418', new ApiError('HTTP 418', 418), 'No se pudo completar la operación (418).'],
  ])('uses a Spanish status message for %s without detail', (_status, error, expected) => {
    expect(getTransactionErrorMessage(error)).toBe(expected);
  });

  it('accepts a raw string detail without the {detail} wrapper', () => {
    expect(
      getTransactionErrorMessage(new ApiError('HTTP 409', 409, 'Cannot confirm transfer')),
    ).toBe('Solo puedes confirmar el cambio cuando el vendedor haya enviado la prueba.');
  });
});

describe('isDorsalUnavailableError', () => {
  it('detects the real unavailable dorsal detail', () => {
    expect(
      isDorsalUnavailableError(
        new ApiError('HTTP 400', 400, {
          detail: `Dorsal ${DORSAL_ID} is not available (status: reserved)`,
        }),
      ),
    ).toBe(true);
  });

  it('treats every 409 as unavailable and other errors as not', () => {
    expect(isDorsalUnavailableError(new ApiError('HTTP 409', 409, { detail: 'Conflict' }))).toBe(
      true,
    );
    expect(
      isDorsalUnavailableError(new ApiError('HTTP 422', 422, { detail: 'Invalid data' })),
    ).toBe(false);
    expect(isDorsalUnavailableError(new Error('Dorsal is not available'))).toBe(false);
  });

  it('detects Spanish "reservado" details', () => {
    expect(
      isDorsalUnavailableError(new ApiError('HTTP 400', 400, { detail: 'Dorsal reservado' })),
    ).toBe(true);
  });
});

describe('isSellerOnboardingRequiredError', () => {
  it('detects a 403 about onboarding', () => {
    expect(
      isSellerOnboardingRequiredError(
        new ForbiddenError({
          detail: 'Seller must complete onboarding before publishing a dorsal.',
        }),
      ),
    ).toBe(true);
  });

  it('ignores other 403 and non 403 errors', () => {
    expect(isSellerOnboardingRequiredError(new ForbiddenError({ detail: 'Nope' }))).toBe(false);
    expect(
      isSellerOnboardingRequiredError(new ApiError('HTTP 409', 409, { detail: 'onboarding' })),
    ).toBe(false);
  });
});
