import { z } from 'zod';
import { PhoneNumber, Uuid, blankToNull } from './common';

export const Gender = z.enum(['male', 'female', 'other', 'prefer_not_to_say']);
export type Gender = z.infer<typeof Gender>;
export const ShirtSize = z.enum(['XS', 'S', 'M', 'L', 'XL', 'XXL']);
export type ShirtSize = z.infer<typeof ShirtSize>;

/**
 * DNI, NIE o pasaporte. Los tres van en el campo `dni`; el pasaporte lleva delante su país
 * (`FR:12AB34567`), porque dos países pueden repetir número.
 */
export const IDENTITY_DOCUMENT_PATTERN =
  /^(\d{8}[A-Za-z]|[XYZxyz]\d{7}[A-Za-z]|[A-Za-z]{2}:[A-Za-z0-9]{5,15})$/;
export const IdentityDocument = z.string().regex(IDENTITY_DOCUMENT_PATTERN);

/** `null` si no es un pasaporte. */
export function passportParts(value: string): { country: string; number: string } | null {
  const separator = value.indexOf(':');
  if (separator < 0) return null;
  return { country: value.slice(0, separator), number: value.slice(separator + 1) };
}

/** Países donde se pueden activar los cobros: la zona euro, porque la cartera opera en euros. */
export const SELLER_COUNTRIES = [
  'AT',
  'BE',
  'BG',
  'CY',
  'DE',
  'EE',
  'ES',
  'FI',
  'FR',
  'GR',
  'HR',
  'IE',
  'IT',
  'LT',
  'LU',
  'LV',
  'MT',
  'NL',
  'PT',
  'SI',
  'SK',
] as const;
export type SellerCountry = (typeof SELLER_COUNTRIES)[number];

export const RegisterInput = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  full_name: z.string().min(1),
  dni: IdentityDocument,
  gender: Gender,
  birth_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});
export type RegisterInput = z.infer<typeof RegisterInput>;

export const LoginInput = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});
export type LoginInput = z.infer<typeof LoginInput>;

export const RunnerProfile = z.object({
  whatsapp_number: z.string().nullable().optional(),
  estimated_time: z
    .string()
    .regex(/^\d{2}:\d{2}:\d{2}$/)
    .nullable()
    .optional(),
  t_shirt_size: ShirtSize.nullable().optional(),
  club: z.string().nullable().optional(),
  federation_license: z.string().nullable().optional(),
  medical_info: z.string().nullable().optional(),
  emergency_contact: z.string().nullable().optional(),
  additional_info: z.string().nullable().optional(),
});
export type RunnerProfile = z.infer<typeof RunnerProfile>;

export const ContactAddress = z.object({
  phone_number: z.string().nullable().optional(),
  whatsapp_number: z.string().nullable().optional(),
  postal_code: z.string().nullable().optional(),
  address: z.string().nullable().optional(),
});

/** Estado de los cobros del vendedor (Stripe Connect), tal como lo expone `GET /me` del back. */
export const PayoutsStatus = z.enum(['not_started', 'pending', 'enabled']);
export type PayoutsStatus = z.infer<typeof PayoutsStatus>;

export const UserProfile = z.object({
  id: Uuid,
  email: z.string().email(),
  first_name: z.string().nullable(),
  last_name: z.string().nullable(),
  dni: z.string().nullable(),
  gender: Gender.nullable(),
  age: z.number().int().min(14).max(120).nullable(),
  phone_number: z.string().nullable(),
  whatsapp_number: z.string().nullable().optional(),
  postal_code: z.string().nullable(),
  address: z.string().nullable(),
  estimated_time: z
    .string()
    .regex(/^\d{2}:\d{2}:\d{2}$/)
    .nullable(),
  t_shirt_size: ShirtSize.nullable(),
  club: z.string().nullable(),
  federation_license: z.string().nullable(),
  medical_info: z.string().nullable(),
  emergency_contact: z.string().nullable(),
  additional_info: z.string().nullable(),
  profile_complete: z.boolean(),
  runner_data_complete: z.boolean(),
  // Opcional: un back anterior a este campo no lo envía (se trata como `not_started`).
  payouts_status: PayoutsStatus.optional(),
  avatar_url: z.string().nullable().optional(),
});
export type UserProfile = z.infer<typeof UserProfile>;

export const PatchUserProfileInput = UserProfile.omit({
  id: true,
  email: true,
  whatsapp_number: true,
  estimated_time: true,
  t_shirt_size: true,
  profile_complete: true,
  runner_data_complete: true,
  payouts_status: true,
  avatar_url: true,
})
  .partial()
  .extend({
    dni: z.preprocess(blankToNull, IdentityDocument.nullable()).optional(),
    phone_number: z.preprocess(blankToNull, PhoneNumber.nullable()).optional(),
    emergency_contact: z.preprocess(blankToNull, PhoneNumber.nullable()).optional(),
  });
export type PatchUserProfileInput = z.infer<typeof PatchUserProfileInput>;

export const PublicUserProfile = z.object({
  id: Uuid,
  full_name: z.string().nullable(),
  avg_rating_seller: z.coerce.number().nullable(),
  avg_rating_buyer: z.coerce.number().nullable(),
  total_sales: z.number().int().nonnegative(),
  total_purchases: z.number().int().nonnegative(),
  profile_complete: z.boolean(),
  avatar_url: z.string().nullable().optional(),
});
export type PublicUserProfile = z.infer<typeof PublicUserProfile>;

export const SessionUser = z.object({
  id: Uuid,
  email: z.string().email(),
  name: z.string(),
  image: z.string().url().nullable().optional(),
  token: z.string().optional(),
});
export type SessionUser = z.infer<typeof SessionUser>;
