import { WalletMovement, WalletMovementPage, WalletSummary, WithdrawInput } from '@dorsal/schemas';
import type { HttpClient } from '../http';
import type { WalletPort } from '../ports';

export class WalletHttpAdapter implements WalletPort {
  constructor(private http: HttpClient) {}

  async getSummary() {
    return WalletSummary.parse(await this.http.get('api/v1/wallet'));
  }

  async listMovements(query?: { page?: number; page_size?: number }) {
    return WalletMovementPage.parse(
      await this.http.get('api/v1/wallet/movements', { query: query ?? {} }),
    );
  }

  async withdraw(input: WithdrawInput, idempotencyKey: string) {
    return WalletMovement.parse(
      await this.http.post('api/v1/wallet/withdrawals', {
        body: WithdrawInput.parse(input),
        headers: { 'Idempotency-Key': idempotencyKey },
      }),
    );
  }
}
