'use client';
import { disputeStatusClass } from '@/components/transaction/dispute-thread.client';
import { Button } from '@/components/ui/button';
import { useMyDisputes } from '@/features/transactions/hooks/use-my-disputes';
import { useTransactionError } from '@/features/transactions/hooks/use-transaction-error';
import { formatEventDate } from '@/features/transactions/lib/labels';
import { cn } from '@/lib/utils';
import type { MyDisputeItem } from '@dorsal/schemas';
import { useLocale, useTranslations } from 'next-intl';
import Link from 'next/link';
import { useState } from 'react';

const PAGE_SIZE = 20;

function DisputeRow({ item }: { item: MyDisputeItem }) {
  const t = useTranslations('my_disputes');
  const tStatus = useTranslations('dispute_thread');
  const statusNames = useTranslations('status_label');
  const locale = useLocale();

  return (
    <article className="rounded-lg border border-border bg-bg-card p-4">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-semibold">{item.race_name ?? t('race_fallback')}</h2>
            <span
              className={cn(
                'rounded-full px-2.5 py-0.5 text-xs font-medium',
                disputeStatusClass(item.status),
              )}
            >
              {tStatus(`status.${item.status}`)}
            </span>
          </div>
          <p className="text-sm text-text-secondary">
            {item.my_role === 'buyer' ? t('role_buyer') : t('role_seller')}
            {' · '}
            {t('transaction_status', { status: statusNames(item.transaction_status) })}
          </p>
          <p className="line-clamp-2 break-words text-sm text-text-secondary">{item.reason}</p>
          <p className="text-xs text-text-secondary">
            {t('opened_at', { date: formatEventDate(item.created_at, locale) })}
            {item.resolved_at
              ? ` · ${t('resolved_at', { date: formatEventDate(item.resolved_at, locale) })}`
              : null}
          </p>
        </div>
        <Button asChild size="sm" className="shrink-0">
          <Link href={`/compra/${item.transaction_id}#disputa`}>{t('open_thread')}</Link>
        </Button>
      </div>
    </article>
  );
}

export default function MyDisputesPage() {
  const transactionError = useTransactionError();
  const t = useTranslations('my_disputes');
  const [page, setPage] = useState(1);
  const disputes = useMyDisputes({ page, page_size: PAGE_SIZE });
  const items = disputes.data?.items ?? [];
  const totalPages = disputes.data?.total_pages ?? 0;

  return (
    <div>
      <header className="mb-6">
        <h2 className="display text-3xl">{t('title')}</h2>
        <p className="mt-2 text-sm text-text-secondary">{t('subtitle')}</p>
      </header>

      {disputes.isLoading ? (
        <div className="rounded-lg border border-border bg-bg-card p-5 text-sm text-text-secondary">
          {t('loading')}
        </div>
      ) : null}

      {disputes.isError ? (
        <div
          role="alert"
          className="rounded-lg border border-red-300 bg-red-50 p-5 text-sm text-red-700 dark:border-red-500/40 dark:bg-red-500/10 dark:text-red-300"
        >
          {t('load_error')} {transactionError(disputes.error)}
        </div>
      ) : null}

      {!disputes.isLoading && !disputes.isError ? (
        <div className="space-y-3">
          {items.length > 0 ? (
            items.map((item) => <DisputeRow key={item.dispute_id} item={item} />)
          ) : (
            <div className="rounded-lg border border-border bg-bg-card p-5 text-sm text-text-secondary">
              {t('empty')}
            </div>
          )}
          {totalPages > 1 ? (
            <nav className="flex items-center justify-between gap-3 pt-2" aria-label={t('title')}>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                disabled={page <= 1}
                onClick={() => setPage((current) => Math.max(1, current - 1))}
              >
                {t('previous')}
              </Button>
              <span className="text-sm text-text-secondary">
                {t('page', { page, total: totalPages })}
              </span>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                disabled={page >= totalPages}
                onClick={() => setPage((current) => Math.min(totalPages, current + 1))}
              >
                {t('next')}
              </Button>
            </nav>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
