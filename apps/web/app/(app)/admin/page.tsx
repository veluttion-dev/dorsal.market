'use client';
import { disputeStatusClass } from '@/components/transaction/dispute-thread.client';
import { Button } from '@/components/ui/button';
import { useAdminDisputes } from '@/features/transactions/hooks/use-admin-disputes';
import { useTransactionError } from '@/features/transactions/hooks/use-transaction-error';
import { formatEventDate } from '@/features/transactions/lib/labels';
import { cn } from '@/lib/utils';
import { type AdminDisputeSummary, DisputeListFilter } from '@dorsal/schemas';
import { useSession } from 'next-auth/react';
import { useLocale, useTranslations } from 'next-intl';
import Link from 'next/link';
import { notFound, useSearchParams } from 'next/navigation';
import { Suspense, useState } from 'react';

const PAGE_SIZE = 20;
const DEFAULT_FILTER: DisputeListFilter = 'open';

const FILTERS: DisputeListFilter[] = ['open', 'resolved', 'all'];
const PANEL = 'rounded-lg border-2 border-dashed border-border p-5 text-sm text-text-secondary';
const ERROR_PANEL = 'rounded-lg border border-red-500/40 bg-red-500/10 p-5 text-sm';

function parseFilter(value: string | null): DisputeListFilter {
  const parsed = DisputeListFilter.safeParse(value);
  return parsed.success ? parsed.data : DEFAULT_FILTER;
}

function AdminDisputeRow({ item }: { item: AdminDisputeSummary }) {
  const t = useTranslations('admin');
  const tStatus = useTranslations('dispute_thread');
  const locale = useLocale();

  return (
    <article
      className={cn(
        'rounded-lg border border-l-4 border-border bg-bg-card p-4',
        item.resolved_at ? null : 'border-l-coral',
      )}
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-mono font-bold">
              {t('operation', { id: item.transaction_id.slice(0, 8) })}
            </h2>
            <span
              className={cn(
                'rounded-full px-2.5 py-0.5 text-xs font-medium',
                disputeStatusClass(item.status),
              )}
            >
              {tStatus(`status.${item.status}`)}
            </span>
          </div>
          <p className="line-clamp-2 break-words text-sm text-text-secondary">{item.reason}</p>
          <p className="text-xs text-text-secondary">
            {t('opened_at', { date: formatEventDate(item.created_at, locale) })}
            {item.resolved_at
              ? ` · ${t('resolved_at', { date: formatEventDate(item.resolved_at, locale) })}`
              : null}
          </p>
        </div>
        <Button asChild size="sm" className="shrink-0">
          <Link href={`/admin/disputas/${item.dispute_id}`}>{t('review')}</Link>
        </Button>
      </div>
    </article>
  );
}

function AdminDisputesView() {
  const t = useTranslations('admin');
  const searchParams = useSearchParams();
  const filter = parseFilter(searchParams.get('estado'));

  return (
    <>
      <nav aria-label={t('filters_label')} className="mb-6 flex flex-wrap gap-2">
        {FILTERS.map((option) => {
          const active = option === filter;
          return (
            <Button
              key={option}
              asChild
              size="sm"
              variant={active ? 'default' : 'secondary'}
              className="rounded-full"
            >
              <Link
                href={`/admin?estado=${option}`}
                aria-current={active ? 'page' : undefined}
                replace
                scroll={false}
              >
                {t(`filter.${option}`)}
              </Link>
            </Button>
          );
        })}
      </nav>
      {/* La `key` vuelve a la página 1 al cambiar de filtro. */}
      <AdminDisputesList key={filter} filter={filter} />
    </>
  );
}

function AdminDisputesList({ filter }: { filter: DisputeListFilter }) {
  const transactionError = useTransactionError();
  const t = useTranslations('admin');
  const tCommon = useTranslations('common');
  const [page, setPage] = useState(1);
  const disputes = useAdminDisputes({ status: filter, page, page_size: PAGE_SIZE });
  const items = disputes.data?.items ?? [];
  const totalPages = disputes.data?.total_pages ?? 0;

  return (
    <>
      {disputes.isPending ? <div className={PANEL}>{t('loading_list')}</div> : null}

      {disputes.isError ? (
        <div role="alert" className={ERROR_PANEL}>
          {t('list_error')} {transactionError(disputes.error)}
        </div>
      ) : null}

      {!disputes.isPending && !disputes.isError ? (
        <div className="space-y-3">
          {items.length > 0 ? (
            items.map((item) => <AdminDisputeRow key={item.dispute_id} item={item} />)
          ) : (
            <div className={PANEL}>{t(`empty.${filter}`)}</div>
          )}
          {totalPages > 1 ? (
            <nav
              className="flex items-center justify-between gap-3 pt-2"
              aria-label={tCommon('pages')}
            >
              <Button
                type="button"
                variant="secondary"
                size="sm"
                disabled={page <= 1}
                onClick={() => setPage((current) => Math.max(1, current - 1))}
              >
                {tCommon('previous')}
              </Button>
              <span className="text-sm text-text-secondary">
                {tCommon('page_of', { page, total: totalPages })}
              </span>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                disabled={page >= totalPages}
                onClick={() => setPage((current) => Math.min(totalPages, current + 1))}
              >
                {tCommon('next')}
              </Button>
            </nav>
          ) : null}
        </div>
      ) : null}
    </>
  );
}

export default function AdminPage() {
  const t = useTranslations('admin');
  const session = useSession();
  // El proxy ya redirige sin el grupo admin; esto cubre sesiones que cambian en cliente.
  if (session.status === 'authenticated' && !session.data?.user?.isAdmin) notFound();

  return (
    <main className="container mx-auto max-w-4xl px-4 py-10">
      <header className="mb-8">
        <p className="text-sm font-medium uppercase text-accent">{t('kicker')}</p>
        <h1 className="display mt-1 text-5xl">{t('title')}</h1>
        <p className="mt-2 text-sm text-text-secondary">{t('subtitle')}</p>
      </header>
      <Suspense fallback={<div className={PANEL}>{t('loading_list')}</div>}>
        <AdminDisputesView />
      </Suspense>
    </main>
  );
}
