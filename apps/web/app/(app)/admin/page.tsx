'use client';
import { disputeStatusClass } from '@/components/transaction/dispute-thread.client';
import { Button } from '@/components/ui/button';
import { useAdminDisputes } from '@/features/transactions/hooks/use-admin-disputes';
import { getTransactionErrorMessage } from '@/features/transactions/lib/errors';
import { formatEventDate } from '@/features/transactions/lib/labels';
import { cn } from '@/lib/utils';
import { type AdminDisputeSummary, DisputeListFilter } from '@dorsal/schemas';
import { useSession } from 'next-auth/react';
import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { notFound, useSearchParams } from 'next/navigation';
import { Suspense, useState } from 'react';

const PAGE_SIZE = 20;
const DEFAULT_FILTER: DisputeListFilter = 'open';

const FILTERS: { value: DisputeListFilter; label: string }[] = [
  { value: 'open', label: 'Abiertas' },
  { value: 'resolved', label: 'Resueltas' },
  { value: 'all', label: 'Todas' },
];

const EMPTY_TEXT: Record<DisputeListFilter, string> = {
  open: 'No hay disputas abiertas.',
  resolved: 'Aún no hay disputas resueltas.',
  all: 'No hay disputas.',
};

function parseFilter(value: string | null): DisputeListFilter {
  const parsed = DisputeListFilter.safeParse(value);
  return parsed.success ? parsed.data : DEFAULT_FILTER;
}

function AdminDisputeRow({ item }: { item: AdminDisputeSummary }) {
  const tStatus = useTranslations('dispute_thread');

  return (
    <article className="rounded-lg border border-border bg-bg-card p-4">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-semibold">Operación {item.transaction_id.slice(0, 8)}</h2>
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
            Abierta el {formatEventDate(item.created_at)}
            {item.resolved_at ? ` · Resuelta el ${formatEventDate(item.resolved_at)}` : null}
          </p>
        </div>
        <Button asChild size="sm" className="shrink-0">
          <Link href={`/admin/disputas/${item.dispute_id}`}>Revisar</Link>
        </Button>
      </div>
    </article>
  );
}

function AdminDisputesView() {
  const searchParams = useSearchParams();
  const filter = parseFilter(searchParams.get('estado'));

  return (
    <>
      <nav aria-label="Filtrar disputas" className="mb-6 flex flex-wrap gap-2">
        {FILTERS.map((option) => {
          const active = option.value === filter;
          return (
            <Button key={option.value} asChild size="sm" variant={active ? 'default' : 'secondary'}>
              <Link
                href={`/admin?estado=${option.value}`}
                aria-current={active ? 'page' : undefined}
                replace
                scroll={false}
              >
                {option.label}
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
  const [page, setPage] = useState(1);
  const disputes = useAdminDisputes({ status: filter, page, page_size: PAGE_SIZE });
  const items = disputes.data?.items ?? [];
  const totalPages = disputes.data?.total_pages ?? 0;

  return (
    <>
      {disputes.isPending ? (
        <div className="rounded-lg border border-border bg-bg-card p-5 text-sm text-text-secondary">
          Cargando disputas…
        </div>
      ) : null}

      {disputes.isError ? (
        <div
          role="alert"
          className="rounded-lg border border-red-300 bg-red-50 p-5 text-sm text-red-700"
        >
          No se pudieron cargar las disputas. {getTransactionErrorMessage(disputes.error)}
        </div>
      ) : null}

      {!disputes.isPending && !disputes.isError ? (
        <div className="space-y-3">
          {items.length > 0 ? (
            items.map((item) => <AdminDisputeRow key={item.dispute_id} item={item} />)
          ) : (
            <div className="rounded-lg border border-border bg-bg-card p-5 text-sm text-text-secondary">
              {EMPTY_TEXT[filter]}
            </div>
          )}
          {totalPages > 1 ? (
            <nav className="flex items-center justify-between gap-3 pt-2" aria-label="Páginas">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                disabled={page <= 1}
                onClick={() => setPage((current) => Math.max(1, current - 1))}
              >
                Anterior
              </Button>
              <span className="text-sm text-text-secondary">
                Página {page} de {totalPages}
              </span>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                disabled={page >= totalPages}
                onClick={() => setPage((current) => Math.min(totalPages, current + 1))}
              >
                Siguiente
              </Button>
            </nav>
          ) : null}
        </div>
      ) : null}
    </>
  );
}

export default function AdminPage() {
  const session = useSession();
  // El proxy ya redirige sin el grupo admin; esto cubre sesiones que cambian en cliente.
  if (session.status === 'authenticated' && !session.data?.user?.isAdmin) notFound();

  return (
    <main className="container mx-auto max-w-4xl px-4 py-10">
      <header className="mb-8">
        <p className="text-sm font-medium uppercase text-accent">Administración</p>
        <h1 className="mt-1 text-3xl font-bold">Disputas</h1>
        <p className="mt-2 text-sm text-text-secondary">
          Revisa las disputas, habla con comprador y vendedor y dicta la resolución.
        </p>
      </header>
      <Suspense
        fallback={
          <div className="rounded-lg border border-border bg-bg-card p-5 text-sm text-text-secondary">
            Cargando disputas…
          </div>
        }
      >
        <AdminDisputesView />
      </Suspense>
    </main>
  );
}
