'use client';
import { DisputeDialog } from '@/components/transaction/dispute-dialog.client';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { useConfirmTransfer } from '@/features/transactions/hooks/use-confirm-transfer';
import { useTransactionError } from '@/features/transactions/hooks/use-transaction-error';
import type { TransactionStatus } from '@dorsal/schemas';
import { CheckCircle2, Loader2 } from 'lucide-react';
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
  const transactionError = useTransactionError();
  const t = useTranslations('buyer_actions');
  const confirm = useConfirmTransfer(transactionId);
  const canConfirm = status === 'TRANSFER_SUBMITTED';

  async function submit() {
    try {
      await confirm.mutateAsync();
    } catch (error) {
      toast.error(transactionError(error));
      return;
    }
    toast.success(t('confirmed_toast'));
  }

  return (
    <div className="space-y-3 rounded-lg border border-border bg-bg-card p-5">
      <h2 className="font-semibold">{t('title')}</h2>
      <div className="flex flex-wrap gap-3">
        {canConfirm && (
          <Dialog>
            <DialogTrigger asChild>
              <Button type="button" disabled={confirm.isPending}>
                {confirm.isPending ? <Loader2 className="animate-spin" /> : <CheckCircle2 />}
                {t('confirm')}
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{t('dialog_title')}</DialogTitle>
                <DialogDescription>{t('dialog_body')}</DialogDescription>
              </DialogHeader>
              <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                <DialogClose asChild>
                  <Button type="button" variant="outline">
                    {t('dialog_cancel')}
                  </Button>
                </DialogClose>
                <DialogClose asChild>
                  <Button type="button" onClick={submit}>
                    {t('dialog_confirm')}
                  </Button>
                </DialogClose>
              </div>
            </DialogContent>
          </Dialog>
        )}
        {DISPUTABLE.includes(status) && <DisputeDialog transactionId={transactionId} />}
      </div>
    </div>
  );
}
