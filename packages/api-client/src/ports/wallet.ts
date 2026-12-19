import type {
  TopUpInput,
  WalletMovement,
  WalletMovementPage,
  WalletSummary,
  WithdrawInput,
} from '@dorsal/schemas';

export interface WalletPort {
  getSummary(): Promise<WalletSummary>;
  listMovements(query?: { page?: number; page_size?: number }): Promise<WalletMovementPage>;
  withdraw(input: WithdrawInput): Promise<WalletMovement>;
  topUp(input: TopUpInput): Promise<WalletMovement>;
}
