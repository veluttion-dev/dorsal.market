import { z } from 'zod';
import {
  IsoDate,
  IsoDateTime,
  Pagination,
  PhoneNumber,
  Uuid,
  blankToNull,
  minSaleDate,
} from './common';
import { TransactionStatus } from './transaction';
import { ShirtSize } from './user';

// `distance` modela el tipo de prueba (no solo la distancia). El orden aquí es
// el de presentación en chips/filtros/wizard, que derivan de `Distance.options`.
export const Distance = z.enum([
  '5k',
  '10k',
  '21k',
  '42k',
  'ultra',
  'trail',
  'caminata',
  'triatlon',
  'ironman',
  'ciclismo',
  'other',
]);
export type Distance = z.infer<typeof Distance>;

export const DorsalStatus = z.enum(['draft', 'published', 'reserved', 'sold', 'cancelled']);
export type DorsalStatus = z.infer<typeof DorsalStatus>;

export const IncludedItems = z.object({
  chip: z.boolean(),
  shirt: z.boolean(),
  bag: z.boolean(),
  medal: z.boolean(),
  refreshments: z.boolean(),
});
export type IncludedItems = z.infer<typeof IncludedItems>;

export const PurchaseRequirements = z.object({
  requires_estimated_time: z.boolean().default(false),
  requires_shirt_size: z.boolean().default(false),
  requires_emergency_contact: z.boolean().default(false),
  fixed_shirt_size: ShirtSize.nullable().default(null),
});
export type PurchaseRequirements = z.infer<typeof PurchaseRequirements>;

export const ContactInfo = z.object({
  phone: z.preprocess(blankToNull, PhoneNumber.nullable().optional()),
  email: z.preprocess((v) => (v === '' ? null : v), z.string().email().nullable().optional()),
  phone_visible: z.boolean(),
  email_visible: z.boolean(),
});
export type ContactInfo = z.infer<typeof ContactInfo>;

export const DorsalSummary = z.object({
  id: Uuid,
  race_name: z.string(),
  race_date: IsoDate.nullable(),
  location: z.string(),
  distance: Distance,
  price_amount: z.coerce.number().nonnegative(),
  photo_url: z.string().url(),
  status: DorsalStatus.default('published'),
});
export type DorsalSummary = z.infer<typeof DorsalSummary>;

export const DorsalDetail = DorsalSummary.extend({
  bib_number: z.string().nullable(),
  start_corral: z.string().nullable(),
  included_items: IncludedItems,
  purchase_requirements: PurchaseRequirements.default({
    requires_estimated_time: false,
    requires_shirt_size: false,
    requires_emergency_contact: false,
    fixed_shirt_size: null,
  }),
  contact_phone: z.string().nullable(),
  contact_email: z.string().email().nullable(),
  sale_reason: z.string().nullable(),
  seller_id: Uuid,
  seller_name: z.string().nullable().default(null),
  created_at: IsoDateTime,
  updated_at: IsoDateTime,
});
export type DorsalDetail = z.infer<typeof DorsalDetail>;

export const DorsalListResponse = z
  .object({
    items: z.array(DorsalSummary),
  })
  .merge(Pagination);
export type DorsalListResponse = z.infer<typeof DorsalListResponse>;

/**
 * `GET /api/v1/me/dorsals/{id}`: el dorsal propio, para editarlo. Un borrador puede estar a medias y
 * el dueño ve sus datos de contacto aunque estén ocultos a los compradores.
 */
export const MyDorsal = z.object({
  id: Uuid,
  photo_url: z.string(),
  race_name: z.string().nullable(),
  bib_number: z.string().nullable(),
  race_date: z.string().nullable(),
  location: z.string().nullable(),
  distance: z.string().nullable(),
  start_corral: z.string().nullable(),
  included_items: IncludedItems,
  purchase_requirements: PurchaseRequirements,
  price_amount: z.coerce.number().nullable(),
  contact_phone: z.string().nullable(),
  contact_email: z.string().nullable(),
  phone_visible: z.boolean(),
  email_visible: z.boolean(),
  sale_reason: z.string().nullable(),
  status: DorsalStatus,
});
export type MyDorsal = z.infer<typeof MyDorsal>;

/** `GET /api/v1/me/dorsals`: los dorsales propios sin vender, con la operación en curso si la hay. */
export const MyListing = z.object({
  id: Uuid,
  race_name: z.string().nullable(),
  race_date: z.string().nullable(),
  location: z.string().nullable(),
  distance: z.string().nullable(),
  price_amount: z.coerce.number().nullable(),
  photo_url: z.string(),
  status: z.string(),
  transaction_id: Uuid.nullable(),
  transaction_status: TransactionStatus.nullable(),
});
export type MyListing = z.infer<typeof MyListing>;

export const MyListingsResponse = z.object({ items: z.array(MyListing) });
export type MyListingsResponse = z.infer<typeof MyListingsResponse>;

const emptyStringToUndefined = (v: unknown) => (v === '' ? undefined : v);
const emptyStringToNull = (v: unknown) => (v === '' ? null : v);
const emptyNumberToUndefined = (v: unknown) =>
  v === '' || (typeof v === 'number' && Number.isNaN(v)) ? undefined : v;
const blankStringToUndefined = (v: unknown) =>
  typeof v === 'string' && v.trim() === '' ? undefined : v;

// Mismos limites que `PublishDorsalRequest.price_amount` del back (tambien en borradores).
const MIN_PRICE_EUR = 0.5;
const MAX_PRICE_EUR = 999_999.99;
// Mismo patron que `PublishDorsalRequest.bib_number` del back.
export const BIB_NUMBER_REGEX = /^\d{1,10}$/;
const hasAtMostTwoDecimals = (v: number) => Math.abs(v * 100 - Math.round(v * 100)) < 1e-6;

export const PublishDorsalInput = z
  .object({
    publish: z.boolean(),
    photo_url: z.string().url(),
    race_name: z.preprocess(blankStringToUndefined, z.string().trim().min(1).optional()),
    bib_number: z.preprocess(
      blankStringToUndefined,
      z
        .string()
        .trim()
        .regex(BIB_NUMBER_REGEX, 'El dorsal solo admite números (hasta 10 cifras)')
        .optional(),
    ),
    // Vale también para borradores: con menos margen nadie podría llegar a comprarlo.
    race_date: z.preprocess(
      emptyStringToUndefined,
      IsoDate.refine(
        (date) => date >= minSaleDate(),
        'La carrera tiene que ser dentro de al menos 3 días',
      ).optional(),
    ),
    location: z.preprocess(blankStringToUndefined, z.string().trim().min(1).optional()),
    distance: z.preprocess(emptyStringToUndefined, Distance.optional()),
    start_corral: z.preprocess(emptyStringToNull, z.string().nullable().optional()),
    included_items: IncludedItems.optional(),
    purchase_requirements: PurchaseRequirements.default({
      requires_estimated_time: false,
      requires_shirt_size: false,
      requires_emergency_contact: false,
      fixed_shirt_size: null,
    }),
    price_amount: z.preprocess(
      emptyNumberToUndefined,
      z.coerce
        .number()
        .min(MIN_PRICE_EUR, 'El precio minimo es 0,50 €')
        .max(MAX_PRICE_EUR, 'El precio maximo es 999.999,99 €')
        .refine(hasAtMostTwoDecimals, 'El precio admite como mucho dos decimales')
        .optional(),
    ),
    contact: ContactInfo.optional(),
    sale_reason: z.preprocess(emptyStringToNull, z.string().nullable().optional()),
  })
  .superRefine((v, ctx) => {
    if (!v.publish) return;

    if (v.purchase_requirements.fixed_shirt_size && v.purchase_requirements.requires_shirt_size) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'No puedes usar una talla fija y solicitar talla al comprador',
        path: ['purchase_requirements', 'requires_shirt_size'],
      });
    }
    if (v.purchase_requirements.fixed_shirt_size && !v.included_items?.shirt) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'La talla fija requiere que el dorsal incluya camiseta',
        path: ['purchase_requirements', 'fixed_shirt_size'],
      });
    }

    const required = [
      ['race_name', v.race_name, 'Introduce el nombre de la carrera'],
      ['race_date', v.race_date, 'Introduce la fecha de la carrera'],
      ['location', v.location, 'Introduce la ubicacion'],
      ['distance', v.distance, 'Selecciona una distancia'],
      ['included_items', v.included_items, 'Indica que incluye el dorsal'],
      ['price_amount', v.price_amount, 'Introduce un precio valido'],
    ] as const;

    for (const [path, value, message] of required) {
      if (value === undefined || value === null || value === '') {
        ctx.addIssue({ code: z.ZodIssueCode.custom, message, path: [path] });
      }
    }

    if (!v.contact?.phone?.trim() && !v.contact?.email?.trim()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Introduce un telefono o un email de contacto',
        path: ['contact', 'phone'],
      });
    }
  });
export type PublishDorsalInput = z.infer<typeof PublishDorsalInput>;

export const PublishDorsalResponse = z.object({
  dorsal_id: Uuid,
  status: DorsalStatus,
});
export type PublishDorsalResponse = z.infer<typeof PublishDorsalResponse>;

export const SearchDorsalsQuery = z.object({
  race_name: z.string().optional(),
  distance: z.array(Distance).optional(),
  price_min: z.coerce.number().nonnegative().optional(),
  price_max: z.coerce.number().nonnegative().optional(),
  location: z.string().optional(),
  date_from: IsoDate.optional(),
  date_to: IsoDate.optional(),
  sort_by: z.enum(['price', 'race_date', 'created_at']).optional(),
  sort_order: z.enum(['asc', 'desc']).optional(),
  page: z.coerce.number().int().positive().optional(),
  page_size: z.coerce.number().int().positive().max(100).optional(),
});
export type SearchDorsalsQuery = z.infer<typeof SearchDorsalsQuery>;
