'use client';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import type { TransactionStatus } from '@dorsal/schemas';
import { Medal } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';
import { ReviewForm, isReviewableStatus } from './review-form.client';

const promptedKey = (transactionId: string) => `kmbio:review-prompted:${transactionId}`;

/**
 * Al cerrarse la operación, comprador y vendedor se valoran entre sí. El modal se abre solo la primera
 * vez que se entra a una operación terminada; después queda la tarjeta para valorar cuando se quiera.
 */
export function ReviewPrompt({
  transactionId,
  status,
  counterpartName,
}: {
  transactionId: string;
  status: TransactionStatus;
  /** A quién se valora. */
  counterpartName?: string | null;
}) {
  const t = useTranslations('review');
  const [open, setOpen] = useState(false);
  const [done, setDone] = useState(false);
  const reviewable = isReviewableStatus(status);
  const firstName = counterpartName?.trim().split(/\s+/)[0];

  useEffect(() => {
    if (!reviewable) return;
    try {
      if (localStorage.getItem(promptedKey(transactionId))) return;
      localStorage.setItem(promptedKey(transactionId), '1');
    } catch {
      // Sin almacenamiento se abre una vez por visita.
    }
    setOpen(true);
  }, [reviewable, transactionId]);

  if (!reviewable || done) return null;

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-bg-card p-5">
        <div>
          <h2 className="font-semibold">{t('title')}</h2>
          <p className="mt-1 text-sm text-text-secondary">{t('prompt_body')}</p>
        </div>
        <Button type="button" onClick={() => setOpen(true)} className="min-h-11 gap-2">
          <Medal aria-hidden="true" />
          {t('prompt_cta')}
        </Button>
      </div>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[90dvh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 font-brand text-3xl uppercase">
              <Medal aria-hidden="true" className="size-7 text-accent" />
              {t('dialog_title')}
            </DialogTitle>
            <DialogDescription>
              {firstName
                ? t('dialog_description_named', { name: firstName })
                : t('dialog_description')}
            </DialogDescription>
          </DialogHeader>
          <ReviewForm
            transactionId={transactionId}
            status={status}
            embedded
            onDone={() => {
              setDone(true);
              setOpen(false);
            }}
          />
          <Button
            type="button"
            variant="outline"
            onClick={() => setOpen(false)}
            className="min-h-11 w-full"
          >
            {t('skip')}
          </Button>
        </DialogContent>
      </Dialog>
    </>
  );
}
