'use client';
import { TrackEvent } from '@/components/track-event.client';
import { Button } from '@/components/ui/button';
import { useBuyerTransaction } from '@/features/transactions/hooks/use-buyer-transaction';
import { CheckCircle2, Clock, ListChecks, XCircle } from 'lucide-react';
import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';

export default function ConfirmationPage() {
  const t = useTranslations('confirmation');
  const statusNames = useTranslations('status_label');
  const searchParams = useSearchParams();
  const transactionId = searchParams.get('tx');
  const tx = useBuyerTransaction(transactionId);

  const status = tx.data?.status;
  const closed = status === 'CANCELLED' || status === 'REFUNDED_TO_BUYER';
  const paid = Boolean(status) && !closed && status !== 'PENDING_PAYMENT';
  const title = !status
    ? t('checking_title')
    : status === 'PENDING_PAYMENT'
      ? t('pending_title')
      : status === 'CANCELLED'
        ? t('cancelled_title')
        : status === 'REFUNDED_TO_BUYER'
          ? t('refunded_title')
          : t('title');
  const Icon = paid ? CheckCircle2 : closed ? XCircle : Clock;

  return (
    <main className="container mx-auto max-w-2xl px-4 py-12">
      <div className="space-y-6 rounded-lg border border-border bg-bg-card p-6">
        <Icon
          aria-hidden="true"
          className={paid ? 'h-10 w-10 text-olive' : 'h-10 w-10 text-text-secondary'}
        />
        <div>
          <h1 className="display text-4xl">{title}</h1>
          <p className="mt-2 text-text-secondary">
            {status
              ? t('current_status', { status: statusNames(status) })
              : tx.isError
                ? t('load_error')
                : t('preparing')}
          </p>
          {status === 'PENDING_PAYMENT' && (
            <p className="mt-2 text-text-secondary">{t('pending_body')}</p>
          )}
        </div>
        <div className="flex flex-wrap gap-3">
          {paid && <TrackEvent event="payment_confirmed" />}
          {transactionId && (
            <Button asChild>
              <Link href={`/compra/${transactionId}`}>
                <ListChecks />
                {t('view_tracking')}
              </Link>
            </Button>
          )}
          <Button asChild variant="outline">
            <Link href="/perfil/historial">{t('my_history')}</Link>
          </Button>
        </div>
      </div>
    </main>
  );
}
