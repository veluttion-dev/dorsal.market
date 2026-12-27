import { z } from 'zod';
import { IsoDateTime, Pagination, Uuid } from './common';

/** El mismo mínimo que exige el back. */
export const WALLET_MIN_WITHDRAWAL_EUR = 5;

const Amount = z.coerce.number().finite();
const hasAtMostTwoDecimals = (v: number) => Math.abs(v * 100 - Math.round(v * 100)) < 1e-6;

/** La cartera es el saldo de la cuenta de cobros de Stripe del vendedor (opción A del diseño). */
export const WalletSummary = z.object({
  currency: z.literal('EUR').default('EUR'),
  /** Dinero que se puede retirar ya. */
  available_amount: Amount.nonnegative(),
  /** Ventas pagadas sin liberar, más lo liberado que Stripe aún no ha asentado. */
  pending_amount: Amount.nonnegative(),
  /** Falso hasta que el vendedor completa el alta de cobros. */
  payouts_enabled: z.boolean(),
});
export type WalletSummary = z.infer<typeof WalletSummary>;

export const WalletMovementType = z.enum(['SALE_RELEASED', 'WITHDRAWAL', 'PURCHASE', 'REFUND']);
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

/** El destino no se envía: es la cuenta bancaria que el vendedor registró en Stripe. */
export const WithdrawInput = z.object({
  amount: z
    .number({ invalid_type_error: 'Introduce un importe' })
    .min(WALLET_MIN_WITHDRAWAL_EUR, `El mínimo es ${WALLET_MIN_WITHDRAWAL_EUR} €`)
    .refine(hasAtMostTwoDecimals, 'Como máximo dos decimales'),
});
export type WithdrawInput = z.infer<typeof WithdrawInput>;
