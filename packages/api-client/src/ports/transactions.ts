import type {
  AdminAccount,
  AdminDisputePage,
  AssignDisputeInput,
  BuyerTransactionDetail,
  Dispute,
  DisputeImageUpload,
  DisputeListFilter,
  DisputeMessage,
  DisputeThread,
  MyDisputePage,
  PostDisputeMessageInput,
  ProofUploadUrlResponse,
  ReserveListingResponse,
  ResolveDisputeInput,
  RunnerDataInput,
  SellerCountry,
  SellerOnboardingResponse,
  SellerProblemCategory,
  SellerProblemReportCreated,
  SellerTransactionDetail,
  TransactionListResponse,
} from '@dorsal/schemas';

export interface TransactionsPort {
  /** `country` solo cuenta al crear la cuenta de cobros: después Stripe no deja cambiarlo. */
  onboardSeller(country?: SellerCountry): Promise<SellerOnboardingResponse>;

  reserveListing(input: {
    dorsalId: string;
    runnerData?: RunnerDataInput;
  }): Promise<ReserveListingResponse>;
  updateCheckoutRunnerData(
    id: string,
    runnerData: RunnerDataInput,
  ): Promise<{ processed: boolean }>;
  expireReservation(id: string): Promise<{ processed: boolean }>;

  getBuyerTransaction(id: string): Promise<BuyerTransactionDetail>;
  getSellerTransaction(id: string): Promise<SellerTransactionDetail>;

  getProofUploadUrl(id: string, input: { contentType: string }): Promise<ProofUploadUrlResponse>;
  uploadProofMultipart(id: string, file: File): Promise<{ processed: boolean }>;
  submitProofUrl(id: string, input: { proofFileUrl: string }): Promise<{ processed: boolean }>;

  markTransferInProgress(id: string): Promise<{ processed: boolean }>;

  confirmTransfer(id: string): Promise<{ processed: boolean }>;
  openDispute(id: string, input: { reason: string }): Promise<Dispute>;

  getDisputeThread(transactionId: string): Promise<DisputeThread>;
  postDisputeMessage(
    transactionId: string,
    input: PostDisputeMessageInput,
  ): Promise<DisputeMessage>;
  /** Sube una imagen para un mensaje del hilo (participante). Devuelve su clave. */
  uploadDisputeImage(transactionId: string, file: File): Promise<DisputeImageUpload>;
  listMyDisputes(query?: { page?: number; page_size?: number }): Promise<MyDisputePage>;

  listAdmins(): Promise<AdminAccount[]>;
  assignDispute(disputeId: string, input: AssignDisputeInput): Promise<void>;
  listAdminDisputes(query?: {
    status?: DisputeListFilter;
    mine?: boolean;
    page?: number;
    page_size?: number;
  }): Promise<AdminDisputePage>;
  getAdminDispute(disputeId: string): Promise<DisputeThread>;
  postAdminDisputeMessage(
    disputeId: string,
    input: PostDisputeMessageInput,
  ): Promise<DisputeMessage>;
  /** Sube una imagen para un mensaje del hilo (administración). Devuelve su clave. */
  uploadAdminDisputeImage(disputeId: string, file: File): Promise<DisputeImageUpload>;
  resolveDispute(disputeId: string, input: ResolveDisputeInput): Promise<void>;

  createSellerProblemReport(input: {
    transactionId: string;
    category: SellerProblemCategory;
    message: string;
    files?: File[];
  }): Promise<SellerProblemReportCreated>;

  listMyPurchases(query?: {
    status?: string;
    limit?: number;
    offset?: number;
  }): Promise<TransactionListResponse>;
  listMySales(query?: {
    status?: string;
    limit?: number;
    offset?: number;
  }): Promise<TransactionListResponse>;
}
