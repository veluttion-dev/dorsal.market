'use client';
import { CharCounter } from '@/components/form/char-counter';
import { MedalInput } from '@/components/rating/medal-input.client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useTransactionError } from '@/features/transactions/hooks/use-transaction-error';
import { useCreateReview } from '@/features/users/hooks/use-create-review';
import { REVIEW_COMMENT_MAX, type TransactionStatus } from '@dorsal/schemas';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { toast } from 'sonner';

const REVIEWABLE_STATUSES: TransactionStatus[] = ['RELEASED_TO_SELLER', 'REFUNDED_TO_BUYER'];

export function isReviewableStatus(status: TransactionStatus) {
  return REVIEWABLE_STATUSES.includes(status);
}

function isDuplicateReviewError(error: unknown) {
  return (
    typeof error === 'object' &&
    error !== null &&
    'status' in error &&
    (error as { status?: unknown }).status === 409
  );
}

export function ReviewForm({
  transactionId,
  status,
  embedded = false,
  onDone,
}: {
  transactionId: string;
  status: TransactionStatus;
  /** Dentro de un modal: sin borde ni título propios. */
  embedded?: boolean;
  /** Se llama al guardar la valoración o al ver que ya existía. */
  onDone?: () => void;
}) {
  const transactionError = useTransactionError();
  const t = useTranslations('review');
  const createReview = useCreateReview();
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewSubmitted, setReviewSubmitted] = useState(false);

  if (!isReviewableStatus(status) || reviewSubmitted) return null;

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    try {
      await createReview.mutateAsync({
        transaction_id: transactionId,
        rating,
        comment: comment.trim() || undefined,
      });
      setReviewSubmitted(true);
      toast.success(t('saved_toast'));
      onDone?.();
    } catch (error) {
      if (isDuplicateReviewError(error)) {
        setReviewSubmitted(true);
        toast.error(t('already_reviewed_toast'));
        onDone?.();
        return;
      }
      toast.error(transactionError(error));
    }
  }

  return (
    <form
      className={embedded ? undefined : 'rounded-lg border border-border bg-bg-card p-5'}
      onSubmit={submit}
    >
      {embedded ? null : <h2 className="font-semibold">{t('title')}</h2>}
      <MedalInput value={rating} onChange={setRating} className={embedded ? undefined : 'mt-4'} />
      <div className="mt-4 space-y-1.5">
        <Label htmlFor="review-comment">{t('comment_label')}</Label>
        <Input
          id="review-comment"
          value={comment}
          maxLength={REVIEW_COMMENT_MAX}
          aria-describedby="review-comment-counter"
          onChange={(event) => setComment(event.target.value)}
        />
        <CharCounter id="review-comment-counter" count={comment.length} max={REVIEW_COMMENT_MAX} />
        <p className="text-xs text-text-secondary">{t('private_note')}</p>
      </div>
      <Button type="submit" className="mt-4 w-full" disabled={createReview.isPending}>
        {t('save')}
      </Button>
    </form>
  );
}
