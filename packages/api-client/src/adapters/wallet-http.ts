import {
  TopUpInput,
  WalletMovement,
  WalletMovementPage,
  WalletSummary,
  WithdrawInput,
} from '@dorsal/schemas';
import type { HttpClient } from '../http';
import type { WalletPort } from '../ports';

/** Contrato propuesto: el back todavía no tiene wallet, así que lo cubre MSW hasta que exista. */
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

  async withdraw(input: WithdrawInput) {
    return WalletMovement.parse(
      await this.http.post('api/v1/wallet/withdrawals', { body: WithdrawInput.parse(input) }),
    );
  }

  async topUp(input: TopUpInput) {
    return WalletMovement.parse(
      await this.http.post('api/v1/wallet/top-ups', { body: TopUpInput.parse(input) }),
    );
  }
}
