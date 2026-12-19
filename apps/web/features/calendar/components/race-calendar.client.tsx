'use client';
import { DistanceChips } from '@/components/dorsal/distance-chips.client';
import { Button } from '@/components/ui/button';
import { DISTANCE_TONE } from '@/features/dorsals/lib/distance-colors';
import { distanceLabel } from '@/features/dorsals/lib/distances';
import { formatDate } from '@/i18n/format-date';
import { Distance, type Race } from '@dorsal/schemas';
import { ExternalLink, Search, X } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import Link from 'next/link';
import {
  parseAsArrayOf,
  parseAsInteger,
  parseAsString,
  parseAsStringEnum,
  useQueryStates,
} from 'nuqs';
import { type RaceFilters, filterRaces, groupByMonth, hasFilters } from '../lib/filter-races';

const PARSERS = {
  q: parseAsString.withDefault(''),
  distance: parseAsArrayOf(parseAsStringEnum([...Distance.options])).withDefault([]),
  month: parseAsInteger.withDefault(0),
  province: parseAsString.withDefault(''),
};

const SELECT =
  'min-h-11 w-full rounded-lg border-2 border-border bg-bg-card px-3 text-sm font-semibold focus:border-accent focus:ring-0';

/** Buscador y lista de carreras del año. Los filtros viven en la URL, así se puede compartir una búsqueda. */
export function RaceCalendar({ races }: { races: Race[] }) {
  const t = useTranslations('calendar');
  const tDistance = useTranslations('distance');
  const locale = useLocale();
  const [query, setQuery] = useQueryStates(PARSERS);

  const filters: RaceFilters = {
    q: query.q,
    distances: query.distance,
    month: query.month,
    province: query.province,
  };
  const visible = filterRaces(races, filters);
  const groups = groupByMonth(visible);
  const provinces = [...new Set(races.map((race) => race.province))].sort((a, b) =>
    a.localeCompare(b, 'es'),
  );
  const months = [...new Set(races.map((race) => Number(race.date.slice(5, 7))))].sort(
    (a, b) => a - b,
  );

  return (
    <div className="space-y-5">
      <div className="space-y-4 rounded-lg border-2 border-border bg-bg-card p-3 sm:p-4">
        <div className="relative">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 size-5 -translate-y-1/2 text-text-muted"
          />
          <input
            type="search"
            aria-label={t('search_label')}
            placeholder={t('search_placeholder')}
            value={query.q}
            onChange={(event) => void setQuery({ q: event.target.value || null })}
            className="min-h-12 w-full rounded-lg border-2 border-border bg-bg-primary pl-11 pr-3 text-lg placeholder:text-text-muted focus:border-accent focus:ring-0"
          />
        </div>

        <DistanceChips
          value={query.distance}
          onChange={(next) => void setQuery({ distance: next.length ? next : null })}
        />

        <div className="grid gap-3 sm:grid-cols-2">
          <label className="space-y-1 text-xs font-bold uppercase tracking-wide text-text-muted">
            {t('filter_month')}
            <select
              className={SELECT}
              value={query.month}
              onChange={(event) => void setQuery({ month: Number(event.target.value) || null })}
            >
              <option value={0}>{t('all_months')}</option>
              {months.map((month) => (
                <option key={month} value={month}>
                  {t(`months.${month}`)}
                </option>
              ))}
            </select>
          </label>
          <label className="space-y-1 text-xs font-bold uppercase tracking-wide text-text-muted">
            {t('filter_province')}
            <select
              className={SELECT}
              value={query.province}
              onChange={(event) => void setQuery({ province: event.target.value || null })}
            >
              <option value="">{t('all_provinces')}</option>
              {provinces.map((province) => (
                <option key={province} value={province}>
                  {province}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      <div className="flex min-h-11 items-center justify-between gap-3">
        <p aria-live="polite" className="font-mono text-sm font-bold">
          {t('count', { count: visible.length })}
        </p>
        {hasFilters(filters) ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void setQuery({ q: null, distance: null, month: null, province: null })}
          >
            <X aria-hidden="true" />
            {t('clear')}
          </Button>
        ) : null}
      </div>

      {visible.length === 0 ? (
        <div className="rounded-lg border-2 border-dashed border-border p-8 text-center">
          <p className="display text-3xl">{t('empty_title')}</p>
          <p className="mt-2 text-text-secondary">{t('empty_body')}</p>
        </div>
      ) : (
        groups.map((group) => (
          <section key={group.month} aria-labelledby={`month-${group.month}`}>
            <h2
              id={`month-${group.month}`}
              className="display sticky top-16 z-10 border-b-2 border-ink bg-bg-primary py-2 text-3xl"
            >
              {t(`months.${group.month}`)}
            </h2>
            <ul className="divide-y divide-border">
              {group.races.map((race) => (
                <li
                  key={race.id}
                  className="grid gap-3 py-4 sm:grid-cols-[88px_minmax(0,1fr)_auto]"
                >
                  <p className="flex items-baseline gap-2 sm:block">
                    <span className="display block text-5xl leading-none">
                      {race.date.slice(8)}
                    </span>
                    <span className="font-mono text-xs font-bold uppercase text-text-secondary">
                      {formatDate(new Date(`${race.date}T00:00:00Z`), locale, {
                        month: 'short',
                        timeZone: 'UTC',
                      })}
                    </span>
                  </p>
                  <div className="min-w-0 space-y-2">
                    <h3 className="text-lg font-bold leading-tight">{race.name}</h3>
                    <p className="text-sm text-text-secondary">
                      {race.city} · {race.province}
                    </p>
                    <ul className="flex flex-wrap gap-1.5" aria-label={t('distances_label')}>
                      {race.distances.map((distance) => (
                        <li
                          key={distance}
                          className="rounded-full px-2.5 py-0.5 font-mono text-xs font-bold"
                          style={{
                            backgroundColor: DISTANCE_TONE[distance].bg,
                            color: DISTANCE_TONE[distance].fg,
                          }}
                        >
                          {distanceLabel(distance, tDistance)}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="flex flex-wrap items-start gap-2 sm:flex-col sm:items-stretch">
                    <Button asChild size="sm" className="min-h-11">
                      <Link href={{ pathname: '/dorsales', query: { race_name: race.name } }}>
                        {t('see_dorsals')}
                      </Link>
                    </Button>
                    <Button asChild size="sm" variant="outline" className="min-h-11 gap-1.5">
                      <a href={race.url} target="_blank" rel="noopener noreferrer">
                        {t('official_site')}
                        <ExternalLink aria-hidden="true" className="size-4" />
                        <span className="sr-only">{t('opens_new_tab')}</span>
                      </a>
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        ))
      )}
    </div>
  );
}
