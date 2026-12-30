import {
  AdminAccount,
  AdminDisputePage,
  AssignDisputeInput,
  BuyerTransactionDetail,
  Dispute,
  DisputeImageUpload,
  type DisputeListFilter,
  DisputeMessage,
  DisputeThread,
  MyDisputePage,
  PostDisputeMessageInput,
  ProofUploadUrlResponse,
  ReserveListingResponse,
  ResolveDisputeInput,
  type RunnerDataInput,
  type SellerCountry,
  SellerOnboardingResponse,
  type SellerProblemCategory,
  SellerProblemReportCreated,
  SellerTransactionDetail,
  TransactionListResponse,
} from '@dorsal/schemas';
import { z } from 'zod';
import type { HttpClient } from '../http';
import type { TransactionsPort } from '../ports';

const ExpireReservationResponse = z.object({ processed: z.boolean() });
const UpdateCheckoutRunnerDataResponse = z.object({ processed: z.boolean() });
const TransactionActionResponse = z.object({ processed: z.boolean() });

function normalizeUtcDateTime(value: string) {
  return /(?:Z|[+-]\d{2}:\d{2})$/i.test(value) ? value : `${value}Z`;
}

function normalizeOptionalUtcDateTime(value: string | null) {
  return value === null ? null : normalizeUtcDateTime(value);
}

function normalizeDisputeMessage(message: DisputeMessage): DisputeMessage {
  return { ...message, created_at: normalizeUtcDateTime(message.created_at) };
}

function normalizeDisputeThread(thread: DisputeThread): DisputeThread {
  return {
    ...thread,
    created_at: normalizeUtcDateTime(thread.created_at),
    resolved_at: normalizeOptionalUtcDateTime(thread.resolved_at),
    transaction: {
      ...thread.transaction,
      disputed_at: normalizeOptionalUtcDateTime(thread.transaction.disputed_at),
    },
    messages: thread.messages.map(normalizeDisputeMessage),
  };
}

function normalizeDisputeDates<T extends { created_at: string; resolved_at: string | null }>(
  item: T,
): T {
  return {
    ...item,
    created_at: normalizeUtcDateTime(item.created_at),
    resolved_at: normalizeOptionalUtcDateTime(item.resolved_at),
  };
}

// Multipart con el campo `file`; el cliente HTTP deja que el navegador fije el boundary.
function disputeImageForm(file: File) {
  const fd = new FormData();
  fd.append('file', file);
  return fd;
}

export class TransactionsHttpAdapter implements TransactionsPort {
  constructor(private http: HttpClient) {}

  async onboardSeller(country?: SellerCountry) {
    return SellerOnboardingResponse.parse(
      await this.http.post('api/v1/sellers/onboard', country ? { body: { country } } : undefined),
    );
  }

  async reserveListing(input: { dorsalId: string; runnerData?: RunnerDataInput }) {
    const response = ReserveListingResponse.parse(
      await this.http.post('api/v1/transactions', {
        body: {
          dorsal_id: input.dorsalId,
          ...(input.runnerData ? { runner_data: input.runnerData } : {}),
        },
      }),
    );
    return {
      ...response,
      reservation_expires_at: normalizeUtcDateTime(response.reservation_expires_at),
    };
  }

  async expireReservation(id: string) {
    return ExpireReservationResponse.parse(
      await this.http.post(`api/v1/transactions/${id}/expire-reservation`),
    );
  }

  async updateCheckoutRunnerData(id: string, runnerData: RunnerDataInput) {
    return UpdateCheckoutRunnerDataResponse.parse(
      await this.http.patch(`api/v1/transactions/${id}/runner-data`, {
        body: runnerData,
      }),
    );
  }

  async getBuyerTransaction(id: string) {
    return BuyerTransactionDetail.parse(await this.http.get(`api/v1/transactions/buyer/${id}`));
  }

  async getSellerTransaction(id: string) {
    return SellerTransactionDetail.parse(await this.http.get(`api/v1/transactions/seller/${id}`));
  }

  async getProofUploadUrl(id: string, input: { contentType: string }) {
    return ProofUploadUrlResponse.parse(
      await this.http.post(`api/v1/transactions/${id}/proof-upload-url`, {
        body: { content_type: input.contentType },
      }),
    );
  }

  async uploadProofMultipart(id: string, file: File) {
    const fd = new FormData();
    fd.append('file', file);
    return TransactionActionResponse.parse(
      await this.http.post(`api/v1/transactions/${id}/upload-proof`, {
        body: fd,
        headers: { 'Idempotency-Key': `upload-proof-${id}-${file.name}-${file.size}` },
      }),
    );
  }

  async submitProofUrl(id: string, input: { proofFileUrl: string }) {
    return TransactionActionResponse.parse(
      await this.http.post(`api/v1/transactions/${id}/proof`, {
        body: { proof_file_url: input.proofFileUrl },
      }),
    );
  }

  async markTransferInProgress(id: string) {
    return TransactionActionResponse.parse(
      await this.http.post(`api/v1/transactions/${id}/transfer-in-progress`),
    );
  }

  async confirmTransfer(id: string) {
    return TransactionActionResponse.parse(
      await this.http.post(`api/v1/transactions/${id}/confirm`, {
        headers: { 'Idempotency-Key': `confirm-transfer-${id}` },
      }),
    );
  }

  async openDispute(id: string, input: { reason: string }) {
    return Dispute.parse(
      await this.http.post(`api/v1/transactions/${id}/dispute`, {
        body: { reason: input.reason },
      }),
    );
  }

  async getDisputeThread(transactionId: string) {
    return normalizeDisputeThread(
      DisputeThread.parse(await this.http.get(`api/v1/transactions/${transactionId}/dispute`)),
    );
  }

  async postDisputeMessage(transactionId: string, input: PostDisputeMessageInput) {
    return normalizeDisputeMessage(
      DisputeMessage.parse(
        await this.http.post(`api/v1/transactions/${transactionId}/dispute/messages`, {
          body: PostDisputeMessageInput.parse(input),
        }),
      ),
    );
  }

  async uploadDisputeImage(transactionId: string, file: File) {
    return DisputeImageUpload.parse(
      await this.http.post(`api/v1/transactions/${transactionId}/dispute/images`, {
        body: disputeImageForm(file),
      }),
    );
  }

  async listMyDisputes(query?: { page?: number; page_size?: number }) {
    const page = MyDisputePage.parse(
      await this.http.get('api/v1/me/disputes', { query: query ?? {} }),
    );
    return { ...page, items: page.items.map(normalizeDisputeDates) };
  }

  async listAdmins() {
    return AdminAccount.array().parse(await this.http.get('api/v1/admin/admins'));
  }

  async assignDispute(disputeId: string, input: AssignDisputeInput) {
    await this.http.post(`api/v1/admin/disputes/${disputeId}/assignee`, {
      body: AssignDisputeInput.parse(input),
    });
  }

  async listAdminDisputes(query?: {
    status?: DisputeListFilter;
    mine?: boolean;
    page?: number;
    page_size?: number;
  }) {
    const page = AdminDisputePage.parse(
      await this.http.get('api/v1/admin/disputes', { query: query ?? {} }),
    );
    return { ...page, items: page.items.map(normalizeDisputeDates) };
  }

  async getAdminDispute(disputeId: string) {
    return normalizeDisputeThread(
      DisputeThread.parse(await this.http.get(`api/v1/admin/disputes/${disputeId}`)),
    );
  }

  async postAdminDisputeMessage(disputeId: string, input: PostDisputeMessageInput) {
    return normalizeDisputeMessage(
      DisputeMessage.parse(
        await this.http.post(`api/v1/admin/disputes/${disputeId}/messages`, {
          body: PostDisputeMessageInput.parse(input),
        }),
      ),
    );
  }

  async uploadAdminDisputeImage(disputeId: string, file: File) {
    return DisputeImageUpload.parse(
      await this.http.post(`api/v1/admin/disputes/${disputeId}/images`, {
        body: disputeImageForm(file),
      }),
    );
  }

  async resolveDispute(disputeId: string, input: ResolveDisputeInput) {
    await this.http.post(`api/v1/admin/disputes/${disputeId}/resolve`, {
      body: ResolveDisputeInput.parse(input),
    });
  }

  async createSellerProblemReport(input: {
    transactionId: string;
    category: SellerProblemCategory;
    message: string;
    files?: File[];
  }) {
    const fd = new FormData();
    fd.append('category', input.category);
    fd.append('message', input.message);
    for (const file of input.files ?? []) fd.append('files', file);
    return SellerProblemReportCreated.parse(
      await this.http.post(`api/v1/transactions/${input.transactionId}/seller-problem-reports`, {
        body: fd,
      }),
    );
  }

  async listMyPurchases(query?: { status?: string; limit?: number; offset?: number }) {
    return TransactionListResponse.parse(
      await this.http.get('api/v1/me/purchases', { query: query ?? {} }),
    );
  }

  async listMySales(query?: { status?: string; limit?: number; offset?: number }) {
    return TransactionListResponse.parse(
      await this.http.get('api/v1/me/sales', { query: query ?? {} }),
    );
  }
}
