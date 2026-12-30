'use client';
import { ProofUploader } from '@/components/transaction/proof-uploader.client';
import { Button } from '@/components/ui/button';
import { useTransactionError } from '@/features/transactions/hooks/use-transaction-error';
import { useTransferInProgress } from '@/features/transactions/hooks/use-transfer-in-progress';
import type { TransactionStatus } from '@dorsal/schemas';
import { Loader2, PlayCircle } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';

export function TransferActions({
  transactionId,
  status,
}: {
  transactionId: string;
  status: TransactionStatus;
}) {
  const t = useTranslations('seller_actions');
  const transactionError = useTransactionError();
  const transfer = useTransferInProgress(transactionId);
  const canStart = status === 'PAYMENT_RECEIVED';
  // El back solo admite la prueba con la venta ya aceptada.
  const canUpload = status === 'TRANSFER_IN_PROGRESS';

  // Sin nada que hacer (disputa, operación cerrada…) no se pinta una tarjeta vacía.
  if (!canStart && !canUpload) return null;

  async function start() {
    try {
      await transfer.mutateAsync();
    } catch (error) {
      toast.error(transactionError(error));
      return;
    }
    toast.success(t('started_toast'));
  }

  return (
    <div className="space-y-4 rounded-lg border border-border bg-bg-card p-5">
      <h2 className="font-semibold">{t('title')}</h2>
      <ol className="list-decimal space-y-1 pl-5 text-sm text-text-secondary">
        {(['accept', 'change', 'proof'] as const).map((step) => (
          <li
            key={step}
            className={
              (step === 'accept') === canStart && step !== 'proof'
                ? 'font-bold text-text-primary'
                : undefined
            }
          >
            {t(`step_${step}`)}
          </li>
        ))}
      </ol>
      {canStart && (
        <Button type="button" disabled={transfer.isPending} onClick={start}>
          {transfer.isPending ? <Loader2 className="animate-spin" /> : <PlayCircle />}
          {t('mark_started')}
        </Button>
      )}
      {canUpload && <ProofUploader transactionId={transactionId} />}
    </div>
  );
}
