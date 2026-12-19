import { z } from 'zod';
import { IsoDateTime, Pagination, Uuid } from './common';

// Importes mínimos y máximos provisionales: los fijará el back cuando exista el wallet.
export const WALLET_MIN_WITHDRAWAL_EUR = 5;
export const WALLET_MIN_TOP_UP_EUR = 5;
export const WALLET_MAX_TOP_UP_EUR = 500;

const Amount = z.coerce.number().finite();
const hasAtMostTwoDecimals = (v: number) => Math.abs(v * 100 - Math.round(v * 100)) < 1e-6;

export const WalletSummary = z.object({
  currency: z.literal('EUR').default('EUR'),
  /** Dinero que se puede retirar ya. */
  available_amount: Amount.nonnegative(),
  /** Ventas en curso: el comprador ya pagó pero aún no confirmó el cambio. */
  pending_amount: Amount.nonnegative(),
});
export type WalletSummary = z.infer<typeof WalletSummary>;

export const WalletMovementType = z.enum([
  'SALE_RELEASED',
  'TOP_UP',
  'WITHDRAWAL',
  'PURCHASE',
  'REFUND',
]);
export type WalletMovementType = z.infer<typeof WalletMovementType>;

export const WalletMovement = z.object({
  id: Uuid,
  type: WalletMovementType,
  /** Con signo: positivo si entra dinero al wallet, negativo si sale. */
  amount: Amount,
  status: z.enum(['COMPLETED', 'PENDING']),
  description: z.string().nullable(),
  created_at: IsoDateTime,
});
export type WalletMovement = z.infer<typeof WalletMovement>;

export const WalletMovementPage = Pagination.extend({ items: z.array(WalletMovement) });
export type WalletMovementPage = z.infer<typeof WalletMovementPage>;

export const WithdrawMethod = z.enum(['bank', 'paypal']);
export type WithdrawMethod = z.infer<typeof WithdrawMethod>;

/** IBAN sin espacios: 2 letras de país, 2 dígitos de control y de 11 a 30 caracteres. */
export const IBAN_REGEX = /^[A-Z]{2}\d{2}[A-Z0-9]{11,30}$/;
export const normalizeIban = (value: string) => value.replace(/\s+/g, '').toUpperCase();

export const WithdrawInput = z
  .object({
    amount: z
      .number({ invalid_type_error: 'Introduce un importe' })
      .min(WALLET_MIN_WITHDRAWAL_EUR, `El mínimo es ${WALLET_MIN_WITHDRAWAL_EUR} €`)
      .refine(hasAtMostTwoDecimals, 'Como máximo dos decimales'),
    method: WithdrawMethod,
    /** IBAN de la cuenta bancaria o correo de la cuenta de PayPal. */
    destination: z.string().trim().min(1, 'Indica dónde quieres recibirlo'),
  })
  .superRefine((input, ctx) => {
    if (input.method === 'bank' && !IBAN_REGEX.test(normalizeIban(input.destination))) {
      ctx.addIssue({ code: 'custom', path: ['destination'], message: 'El IBAN no es válido' });
    }
    if (input.method === 'paypal' && !z.string().email().safeParse(input.destination).success) {
      ctx.addIssue({ code: 'custom', path: ['destination'], message: 'El correo no es válido' });
    }
  });
export type WithdrawInput = z.infer<typeof WithdrawInput>;

export const TopUpInput = z.object({
  amount: z
    .number({ invalid_type_error: 'Introduce un importe' })
    .min(WALLET_MIN_TOP_UP_EUR, `El mínimo es ${WALLET_MIN_TOP_UP_EUR} €`)
    .max(WALLET_MAX_TOP_UP_EUR, `El máximo es ${WALLET_MAX_TOP_UP_EUR} €`)
    .refine(hasAtMostTwoDecimals, 'Como máximo dos decimales'),
});
export type TopUpInput = z.infer<typeof TopUpInput>;
