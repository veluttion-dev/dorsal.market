import { z } from 'zod';

export const Uuid = z.string().uuid();
export type Uuid = z.infer<typeof Uuid>;

export const IsoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'must be YYYY-MM-DD');
export const IsoDateTime = z.string().datetime({ local: true, offset: true });

/** Fecha local del navegador en formato YYYY-MM-DD (no usa `toISOString`, que es UTC). */
export function todayIsoDate(now: Date = new Date()): string {
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${month}-${day}`;
}

// Mismo patron que `PHONE_NUMBER_PATTERN` del back: `+` inicial opcional, de 9 a 15
// digitos y como mucho un espacio entre digitos (los espacios de los extremos se recortan).
export const PHONE_NUMBER_REGEX = /^\+?(?:[0-9] ?){8,14}[0-9]$/;
export const PHONE_NUMBER_MESSAGE =
  'Introduce un teléfono válido: de 9 a 15 dígitos, por ejemplo +34 600 123 456';
export const PhoneNumber = z.string().trim().regex(PHONE_NUMBER_REGEX, PHONE_NUMBER_MESSAGE);
export type PhoneNumber = z.infer<typeof PhoneNumber>;

/** `''` o solo espacios → `null`: permite borrar un telefono opcional. */
export const blankToNull = (v: unknown) => (typeof v === 'string' && v.trim() === '' ? null : v);

export const REVIEW_COMMENT_MAX = 500;

export const Pagination = z.object({
  total: z.number().int().nonnegative(),
  page: z.number().int().positive(),
  page_size: z.number().int().positive(),
  total_pages: z.number().int().nonnegative(),
});
export type Pagination = z.infer<typeof Pagination>;

export const ErrorResponse = z.object({
  detail: z.union([
    z.string(),
    z.array(
      z.object({
        loc: z.array(z.union([z.string(), z.number()])),
        msg: z.string(),
        type: z.string(),
      }),
    ),
  ]),
});
export type ErrorResponse = z.infer<typeof ErrorResponse>;
