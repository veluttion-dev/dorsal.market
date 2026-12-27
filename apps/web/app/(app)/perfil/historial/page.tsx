'use client';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useMyPurchases } from '@/features/transactions/hooks/use-my-purchases';
import { useMySales } from '@/features/transactions/hooks/use-my-sales';
import { formatPrice } from '@dorsal/domain';
import type { TransactionListItem } from '@dorsal/schemas';
import { useLocale, useTranslations } from 'next-intl';
import Link from 'next/link';

function TransactionRow({
  item,
  showReceipt,
}: { item: TransactionListItem; showReceipt: boolean }) {
  const t = useTranslations('history');
  const statusNames = useTranslations('status_label');
  // La etiqueta del back solo existe en español.
  const status = useLocale() === 'es' ? item.ui_status_label : statusNames(item.technical_status);
  return (
    <div className="rounded-lg border border-border bg-bg-card hover:bg-bg-elevated">
      <Link
        href={`/compra/${item.transaction_id}`}
        className="grid gap-1 p-4 sm:grid-cols-[1fr_auto]"
      >
        <div>
          <p className="font-semibold">{item.race_name ?? t('unnamed_race')}</p>
          <p className="text-sm text-text-secondary">{item.location ?? item.payment_method}</p>
        </div>
        <div className="text-left sm:text-right">
          <p className="font-semibold">{formatPrice(item.price)}</p>
          <p className="text-sm text-text-secondary">{status}</p>
        </div>
      </Link>
      {showReceipt && item.technical_status !== 'PENDING_PAYMENT' && (
        <div className="border-t border-border px-4 py-2 text-right">
          <Link
            href={`/compra/${item.transaction_id}/recibo`}
            className="text-sm font-medium text-accent hover:underline"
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
  showReceipt = false,
}: {
  query: {
    isLoading: boolean;
    isError: boolean;
    data: { items: TransactionListItem[] } | undefined;
  };
  emptyLabel: string;
  loadingLabel: string;
  errorLabel: string;
  showReceipt?: boolean;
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
  const items = query.data?.items ?? [];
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
        <TransactionRow key={item.transaction_id} item={item} showReceipt={showReceipt} />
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
            showReceipt
          />
        </TabsContent>
        <TabsContent value="sales" className="mt-5">
          <List
            query={sales}
            emptyLabel={t('no_items')}
            loadingLabel={t('loading')}
            errorLabel={t('load_error')}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}
