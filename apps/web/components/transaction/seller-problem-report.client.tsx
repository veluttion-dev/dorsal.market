'use client';
import { CharCounter } from '@/components/form/char-counter';
import { FilePicker } from '@/components/form/file-picker.client';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useSellerProblemReport } from '@/features/transactions/hooks/use-seller-problem-report';
import { useTransactionError } from '@/features/transactions/hooks/use-transaction-error';
import {
  SELLER_PROBLEM_MESSAGE_MAX,
  SELLER_PROBLEM_MESSAGE_MIN,
  type SellerProblemCategory,
} from '@dorsal/schemas';
import { Loader2, Send } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { toast } from 'sonner';

const IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/webp'] as const;

export function SellerProblemReport({ transactionId }: { transactionId: string }) {
  const transactionError = useTransactionError();
  const t = useTranslations('seller_problem');
  const report = useSellerProblemReport(transactionId);
  const [category, setCategory] = useState<SellerProblemCategory>('buyer_data_issue');
  const [message, setMessage] = useState('');
  const [files, setFiles] = useState<File[]>([]);
  const [error, setError] = useState('');
  const length = message.trim().length;
  const tooShort = length < SELLER_PROBLEM_MESSAGE_MIN;
  const tooLong = length > SELLER_PROBLEM_MESSAGE_MAX;
  const valid = !tooShort && !tooLong;

  function hint() {
    if (tooShort) {
      return t('min_hint', {
        min: SELLER_PROBLEM_MESSAGE_MIN,
        missing: SELLER_PROBLEM_MESSAGE_MIN - length,
      });
    }
    if (tooLong) return t('max_hint', { max: SELLER_PROBLEM_MESSAGE_MAX });
    return null;
  }
  const helper = hint();
  const describedBy = [
    'seller-problem-counter',
    helper ? 'seller-problem-hint' : null,
    error ? 'seller-problem-error' : null,
  ]
    .filter(Boolean)
    .join(' ');

  const CATEGORIES: Array<{ value: SellerProblemCategory; label: string }> = [
    { value: 'buyer_data_issue', label: t('cat_buyer_data') },
    { value: 'race_rejected_transfer', label: t('cat_race_rejected') },
    { value: 'payment_or_payout_issue', label: t('cat_payment') },
    { value: 'other', label: t('cat_other') },
  ];

  async function submit() {
    if (!valid) return;
    setError('');
    try {
      await report.mutateAsync({ category, message: message.trim(), files });
    } catch (submitError) {
      const errorMessage = transactionError(submitError);
      setError(errorMessage);
      toast.error(errorMessage);
      return;
    }
    toast.success(t('sent_toast'));
    setMessage('');
    setFiles([]);
  }

  return (
    <div className="space-y-4 rounded-lg border border-border bg-bg-card p-5">
      <h2 className="font-semibold">{t('title')}</h2>
      <Select
        value={category}
        onValueChange={(value) => setCategory(value as SellerProblemCategory)}
      >
        <SelectTrigger>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {CATEGORIES.map((item) => (
            <SelectItem key={item.value} value={item.value}>
              {item.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <div className="grid gap-2">
        <Label htmlFor="seller-problem-message">{t('message_label')}</Label>
        <textarea
          id="seller-problem-message"
          className="min-h-28 w-full rounded-md border border-border bg-bg-elevated p-3 text-sm outline-none placeholder:text-text-muted focus:ring-1 focus:ring-coral"
          value={message}
          placeholder={t('message_placeholder')}
          aria-invalid={length > 0 && !valid}
          aria-describedby={describedBy}
          onChange={(event) => {
            setMessage(event.currentTarget.value);
            if (error) setError('');
          }}
        />
        <CharCounter
          id="seller-problem-counter"
          count={length}
          min={SELLER_PROBLEM_MESSAGE_MIN}
          max={SELLER_PROBLEM_MESSAGE_MAX}
        />
        {error ? (
          <p
            id="seller-problem-error"
            role="alert"
            className="text-sm text-red-600 dark:text-red-400"
          >
            {error}
          </p>
        ) : null}
      </div>
      <div className="space-y-1">
        <FilePicker
          id="seller-problem-files"
          types={IMAGE_TYPES}
          max={3}
          files={files}
          onChange={setFiles}
        />
        <p className="text-xs text-text-muted">{t('images_only')}</p>
      </div>
      <Button type="button" disabled={!valid || report.isPending} onClick={submit}>
        {report.isPending ? <Loader2 className="animate-spin" /> : <Send />}
        {t('submit')}
      </Button>
      {helper ? (
        <p id="seller-problem-hint" className="text-sm text-text-secondary">
          {helper}
        </p>
      ) : null}
    </div>
  );
}
