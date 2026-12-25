import type {
  WalletMovement,
  WalletMovementPage,
  WalletSummary,
  WithdrawInput,
} from '@dorsal/schemas';

export interface WalletPort {
  getSummary(): Promise<WalletSummary>;
  listMovements(query?: { page?: number; page_size?: number }): Promise<WalletMovementPage>;
  /** La misma clave en un reintento no retira el dinero dos veces. */
  withdraw(input: WithdrawInput, idempotencyKey: string): Promise<WalletMovement>;
}
