'use client';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useMyPurchases } from '@/features/transactions/hooks/use-my-purchases';
import { useMySales } from '@/features/transactions/hooks/use-my-sales';
import { type Role, needsAction } from '@/features/transactions/lib/needs-action';
import { cn } from '@/lib/utils';
import { formatPrice } from '@dorsal/domain';
import type { TransactionListItem, TransactionStatus } from '@dorsal/schemas';
import { ChevronRight } from 'lucide-react';
import { useTranslations } from 'next-intl';
import Link from 'next/link';

function TransactionRow({ item, role }: { item: TransactionListItem; role: Role }) {
  const t = useTranslations('history');
  const steps = useTranslations(`next_step.${role}`);
  const pending = needsAction(role, item.technical_status);
  return (
    <div
      className={cn(
        'rounded-lg border border-l-4 border-border bg-bg-card hover:bg-bg-elevated',
        pending && 'border-l-coral',
      )}
    >
      <Link href={`/compra/${item.transaction_id}`} className="flex items-center gap-3 p-4">
        <div className="min-w-0 flex-1">
          <p className="font-semibold">{item.race_name ?? t('unnamed_race')}</p>
          <p className="text-sm text-text-secondary">
            {[item.location, formatPrice(item.price)].filter(Boolean).join(' · ')}
          </p>
          <p className={cn('mt-1 text-sm font-bold', pending && 'text-accent')}>
            {steps(item.technical_status as TransactionStatus)}
          </p>
        </div>
        <span className="hidden text-sm font-medium sm:inline">{t('open')}</span>
        <ChevronRight className="size-5 shrink-0 text-text-secondary" aria-hidden="true" />
      </Link>
      {role === 'buyer' && item.technical_status !== 'PENDING_PAYMENT' && (
        <div className="border-t border-border px-4 text-right">
          <Link
            href={`/compra/${item.transaction_id}/recibo`}
            className="inline-flex min-h-11 items-center text-sm font-medium text-accent hover:underline"
          >
            {t('view_receipt')}
          </Link>
        </div>
      )}
    </div>
  );
}

function List({
  query,
  emptyLabel,
  loadingLabel,
  errorLabel,
  side,
}: {
  query: {
    isLoading: boolean;
    isError: boolean;
    data: { items: TransactionListItem[] } | undefined;
  };
  emptyLabel: string;
  loadingLabel: string;
  errorLabel: string;
  side: Role;
}) {
  if (query.isLoading) {
    return (
      <div className="rounded-lg border border-border bg-bg-card p-5 text-sm text-text-secondary">
        {loadingLabel}
      </div>
    );
  }
  if (query.isError) {
    return (
      <div
        role="alert"
        className="rounded-lg border border-red-300 bg-red-50 p-5 text-sm text-red-700 dark:border-red-500/40 dark:bg-red-500/10 dark:text-red-300"
      >
        {errorLabel}
      </div>
    );
  }
  // Arriba lo que espera algo de ti.
  const items = [...(query.data?.items ?? [])].sort(
    (a, b) =>
      Number(needsAction(side, b.technical_status)) - Number(needsAction(side, a.technical_status)),
  );
  if (!items.length) {
    return (
      <div className="rounded-lg border border-border bg-bg-card p-5 text-sm text-text-secondary">
        {emptyLabel}
      </div>
    );
  }
  return (
    <div className="space-y-3">
      {items.map((item) => (
        <TransactionRow key={item.transaction_id} item={item} role={side} />
      ))}
    </div>
  );
}

export default function HistoryPage() {
  const t = useTranslations('history');
  const purchases = useMyPurchases({ limit: 20, offset: 0 });
  const sales = useMySales({ limit: 20, offset: 0 });

  return (
    <div>
      <header className="mb-6">
        <h2 className="display text-3xl">{t('title')}</h2>
      </header>
      <Tabs defaultValue="purchases">
        <TabsList>
          <TabsTrigger value="purchases">{t('purchases')}</TabsTrigger>
          <TabsTrigger value="sales">{t('sales')}</TabsTrigger>
        </TabsList>
        <TabsContent value="purchases" className="mt-5">
          <List
            query={purchases}
            emptyLabel={t('no_items')}
            loadingLabel={t('loading')}
            errorLabel={t('load_error')}
            side="buyer"
          />
        </TabsContent>
        <TabsContent value="sales" className="mt-5">
          <List
            query={sales}
            emptyLabel={t('no_items')}
            loadingLabel={t('loading')}
            errorLabel={t('load_error')}
            side="seller"
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}
