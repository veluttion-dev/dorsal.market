'use client';
import { CharCounter } from '@/components/form/char-counter';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { useOpenDispute } from '@/features/transactions/hooks/use-open-dispute';
import { useTransactionError } from '@/features/transactions/hooks/use-transaction-error';
import { DISPUTE_REASON_MAX, DISPUTE_REASON_MIN } from '@dorsal/schemas';
import { AlertTriangle, Loader2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { toast } from 'sonner';

export function DisputeDialog({ transactionId }: { transactionId: string }) {
  const transactionError = useTransactionError();
  const t = useTranslations('dispute');
  const dispute = useOpenDispute(transactionId);
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');
  const length = reason.trim().length;
  const tooShort = length < DISPUTE_REASON_MIN;
  const tooLong = length > DISPUTE_REASON_MAX;
  const valid = !tooShort && !tooLong;

  function hint() {
    if (tooShort) {
      return t('min_hint', { min: DISPUTE_REASON_MIN, missing: DISPUTE_REASON_MIN - length });
    }
    if (tooLong) return t('max_hint', { max: DISPUTE_REASON_MAX });
    return null;
  }

  function onOpenChange(next: boolean) {
    setOpen(next);
    if (!next) setError('');
  }

  async function submit() {
    if (!valid) return;
    setError('');
    try {
      await dispute.mutateAsync({ reason: reason.trim() });
    } catch (submitError) {
      const message = transactionError(submitError);
      setError(message);
      toast.error(message);
      return;
    }
    toast.success(t('opened_toast'));
    setOpen(false);
    setReason('');
  }

  const helper = hint();
  const describedBy = [
    'dispute-reason-counter',
    helper ? 'dispute-reason-hint' : null,
    error ? 'dispute-reason-error' : null,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button type="button" variant="destructive">
          <AlertTriangle />
          {t('trigger')}
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t('title')}</DialogTitle>
          <DialogDescription>{t('description')}</DialogDescription>
        </DialogHeader>
        <div className="grid gap-2">
          <Label htmlFor="dispute-reason">{t('reason_label')}</Label>
          <textarea
            id="dispute-reason"
            className="min-h-28 rounded-md border border-border bg-bg-elevated p-3 text-sm outline-none placeholder:text-text-muted focus:ring-1 focus:ring-coral"
            value={reason}
            placeholder={t('reason_placeholder')}
            aria-invalid={length > 0 && !valid}
            aria-describedby={describedBy}
            onChange={(event) => {
              setReason(event.currentTarget.value);
              if (error) setError('');
            }}
          />
          <CharCounter
            id="dispute-reason-counter"
            count={length}
            min={DISPUTE_REASON_MIN}
            max={DISPUTE_REASON_MAX}
          />
          {error ? (
            <p
              id="dispute-reason-error"
              role="alert"
              className="text-sm text-red-600 dark:text-red-400"
            >
              {error}
            </p>
          ) : null}
        </div>
        <Button type="button" disabled={!valid || dispute.isPending} onClick={submit}>
          {dispute.isPending ? <Loader2 className="animate-spin" /> : null}
          {t('submit')}
        </Button>
        {helper ? (
          <p id="dispute-reason-hint" className="text-sm text-text-secondary">
            {helper}
          </p>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
