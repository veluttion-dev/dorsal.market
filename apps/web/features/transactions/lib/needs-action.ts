export type Role = 'buyer' | 'seller';

const PENDING: Record<Role, readonly string[]> = {
  seller: ['PAYMENT_RECEIVED', 'TRANSFER_IN_PROGRESS'],
  buyer: ['PENDING_PAYMENT', 'TRANSFER_SUBMITTED'],
};

/** Si la operación espera algo de quien la mira. */
export function needsAction(role: Role, status: string): boolean {
  return PENDING[role].includes(status);
}
