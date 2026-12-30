'use client';
import { DorsalGrid } from '@/components/dorsal/dorsal-grid';
import { Button } from '@/components/ui/button';
import { NoResultsAlert } from '@/features/alerts/components/no-results-alert.client';
import { useDorsalsList } from '@/features/dorsals/hooks/use-dorsals-list';
import { FILTER_PARSERS } from '@/features/dorsals/lib/filter-parsers.client';
import { filtersFromQueryState } from '@/features/dorsals/lib/filters-url';
import type { DorsalListResponse, SearchDorsalsQuery } from '@dorsal/schemas';
import { useTranslations } from 'next-intl';
import { useQueryStates } from 'nuqs';
import { Pagination } from './pagination';

export function DorsalsListClient({
  initialData,
}: { initialData?: DorsalListResponse | undefined }) {
  const t = useTranslations('dorsals');
  const [q, setQ] = useQueryStates(FILTER_PARSERS);

  const filters: SearchDorsalsQuery = filtersFromQueryState(q);

  const { data, isFetching, isError, refetch } = useDorsalsList(filters, initialData);

  if (isError && !data) {
    return (
      <div role="alert" className="space-y-4 py-12 text-center">
        <p>{t('load_error')}</p>
        <Button variant="outline" onClick={() => void refetch()}>
          {t('retry')}
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <p aria-live="polite" className="font-mono text-sm text-text-muted">
        {isFetching || !data
          ? t('updating')
          : data.total === 1
            ? t('count_one')
            : t('count', { total: data.total })}
      </p>
      {data && data.items.length === 0 ? (
        <div className="space-y-4 rounded-lg border-2 border-dashed border-border p-12 text-center">
          <p className="text-text-secondary">{t('no_results')}</p>
          <Button variant="outline" onClick={() => void setQ(null)}>
            <ClearLabel />
          </Button>
          {q.race_name?.trim() ? <NoResultsAlert raceName={q.race_name.trim()} /> : null}
        </div>
      ) : (
        <>
          <h2 className="sr-only">{t('results_heading')}</h2>
          <DorsalGrid items={data?.items ?? []} />
        </>
      )}
      {data && data.total_pages > 1 && (
        <Pagination page={data.page} totalPages={data.total_pages} />
      )}
    </div>
  );
}

function ClearLabel() {
  return useTranslations('filters')('clear');
}
