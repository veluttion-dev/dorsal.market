'use client';
import { DisputeDialog } from '@/components/transaction/dispute-dialog.client';
import { Button } from '@/components/ui/button';
import { useConfirmTransfer } from '@/features/transactions/hooks/use-confirm-transfer';
import { getTransactionErrorMessage } from '@/features/transactions/lib/errors';
import type { TransactionStatus } from '@dorsal/schemas';
import { CheckCircle2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';

// El back solo admite abrir disputa desde `TRANSFER_SUBMITTED` (409 en cualquier otro estado).
const DISPUTABLE: TransactionStatus[] = ['TRANSFER_SUBMITTED'];

export function ConfirmAction({
  transactionId,
  status,
}: {
  transactionId: string;
  status: TransactionStatus;
}) {
  const t = useTranslations('buyer_actions');
  const confirm = useConfirmTransfer(transactionId);
  const canConfirm = status === 'TRANSFER_SUBMITTED';

  async function submit() {
    try {
      await confirm.mutateAsync();
    } catch (error) {
      toast.error(getTransactionErrorMessage(error));
      return;
    }
    toast.success(t('confirmed_toast'));
  }

  return (
    <div className="space-y-3 rounded-lg border border-border bg-bg-card p-5">
      <h2 className="font-semibold">{t('title')}</h2>
      <div className="flex flex-wrap gap-3">
        {canConfirm && (
          <Button type="button" disabled={confirm.isPending} onClick={submit}>
            <CheckCircle2 />
            {t('confirm')}
          </Button>
        )}
        {DISPUTABLE.includes(status) && <DisputeDialog transactionId={transactionId} />}
      </div>
    </div>
  );
}
