'use client';
import { Bib } from '@/components/dorsal/bib';
import { DistanceChips } from '@/components/dorsal/distance-chips.client';
import { Button } from '@/components/ui/button';
import { FollowRaceButton } from '@/features/alerts/components/follow-race-button.client';
import { daysUntilRace } from '@/features/dorsals/lib/days-left';
import { DISTANCE_TONE } from '@/features/dorsals/lib/distance-colors';
import { distanceLabel } from '@/features/dorsals/lib/distances';
import { formatRaceDate } from '@/i18n/format-date';
import { useTypedBeforeHydration } from '@/lib/use-typed-before-hydration';
import { cn } from '@/lib/utils';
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
import { useState } from 'react';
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
  const [query, setQuery] = useQueryStates(PARSERS);

  const searchRef = useTypedBeforeHydration<HTMLInputElement>(query.q, (q) => void setQuery({ q }));
  const monthRef = useTypedBeforeHydration<HTMLSelectElement>(String(query.month), (month) => {
    void setQuery({ month: Number(month) || null });
  });
  const provinceRef = useTypedBeforeHydration<HTMLSelectElement>(query.province, (province) => {
    void setQuery({ province });
  });

  const filters: RaceFilters = {
    q: query.q,
    distances: query.distance,
    month: query.month,
    province: query.province,
  };
  const visible = filterRaces(races, filters);
  const groups = groupByMonth(visible);
  // El año entero es demasiado largo: un mes cada vez, salvo cuando se busca algo concreto.
  const [monthsShown, setMonthsShown] = useState(1);
  const shownGroups = filters.q || filters.province ? groups : groups.slice(0, monthsShown);
  const nextGroup = groups[shownGroups.length];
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
            ref={searchRef}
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

        <label className="block space-y-1 text-xs font-bold uppercase tracking-wide text-text-muted">
          {t('filter_province')}
          <select
            ref={provinceRef}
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

      {/* Se queda a la vista al desplazarse: saltar de mes no obliga a volver arriba. */}
      <div className="sticky top-16 z-20 flex flex-wrap items-center gap-3 border-b-2 border-text-primary bg-bg-primary py-2">
        <select
          ref={monthRef}
          aria-label={t('filter_month')}
          className={cn(SELECT, 'w-auto')}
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
        <p aria-live="polite" className="flex-1 font-mono text-sm font-bold">
          {t('count', { count: visible.length })}
        </p>
        {hasFilters(filters) ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="min-h-11"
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
        shownGroups.map((group) => (
          <section key={group.month} aria-labelledby={`month-${group.month}`}>
            <h2
              id={`month-${group.month}`}
              className="display border-b-2 border-border py-2 text-3xl"
            >
              {t(`months.${group.month}`)}
            </h2>
            <ul className="mt-4 grid grid-cols-[repeat(auto-fill,minmax(min(100%,17rem),1fr))] gap-5">
              {group.races.map((race) => (
                <li key={race.id}>
                  <RaceCard race={race} />
                </li>
              ))}
            </ul>
          </section>
        ))
      )}
      {nextGroup ? (
        <Button
          type="button"
          variant="outline"
          className="min-h-12 w-full"
          onClick={() => setMonthsShown(shownGroups.length + 1)}
        >
          {t('show_month', { month: t(`months.${nextGroup.month}`) })}
        </Button>
      ) : null}
    </div>
  );
}

/** La carrera con el mismo dorsal de papel que los dorsales a la venta, para que todo el sitio case. */
function RaceCard({ race }: { race: Race }) {
  const t = useTranslations('calendar');
  const tDorsals = useTranslations('dorsals');
  const tDistance = useTranslations('distance');
  const locale = useLocale();
  const [main = 'other', ...others] = race.distances;
  const label = distanceLabel(main, tDistance);
  const days = daysUntilRace(race.date);

  return (
    <Bib band={race.name} distance={main} className="flex h-full flex-col">
      <p
        className={cn(
          'display px-3 pt-3 text-center',
          label.length > 5 ? 'py-3 text-6xl' : 'text-8xl',
        )}
      >
        {label}
      </p>
      {others.length > 0 ? (
        <ul
          className="flex flex-wrap justify-center gap-1.5 px-6 pt-1"
          aria-label={t('distances_label')}
        >
          {others.map((distance) => (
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
      ) : null}
      <p className="truncate px-6 pb-3 pt-1 text-center font-mono text-xs">
        {formatRaceDate(race.date, locale)} · {race.city}, {race.province}
      </p>
      {days !== null ? (
        <p className="mx-3 flex items-baseline justify-between rounded-sm bg-ink px-3 py-2 font-mono text-xs uppercase text-led">
          <span>{tDorsals('days_before')}</span>
          <span className="font-led text-3xl font-black">{days}</span>
          <span>{tDorsals('days_after')}</span>
        </p>
      ) : null}
      <div className="mt-3" />
      <div className="mx-3 mt-auto grid grid-cols-2 gap-2 border-t-2 border-dashed border-ink px-2 pb-8 pt-3">
        <Button asChild size="sm" className="col-span-2 min-h-11">
          <Link href={{ pathname: '/dorsales', query: { race_name: race.name } }}>
            {t('see_dorsals')}
          </Link>
        </Button>
        <FollowRaceButton raceName={race.name} className="w-full" />
        <Button
          asChild
          size="sm"
          variant="outline"
          className="min-h-11 w-full gap-1.5 bg-transparent"
        >
          <a href={race.url} target="_blank" rel="noopener noreferrer">
            {t('official_site')}
            <ExternalLink aria-hidden="true" className="size-4" />
            <span className="sr-only">{t('opens_new_tab')}</span>
          </a>
        </Button>
      </div>
    </Bib>
  );
}
