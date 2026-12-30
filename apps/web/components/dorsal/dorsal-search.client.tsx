'use client';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ScrollRow } from '@/components/ui/scroll-row.client';
import { FILTER_PARSERS } from '@/features/dorsals/lib/filter-parsers.client';
import { useTypedBeforeHydration } from '@/lib/use-typed-before-hydration';
import { cn } from '@/lib/utils';
import type { Distance } from '@dorsal/schemas';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useQueryStates } from 'nuqs';
import { useState } from 'react';
import { CHIP_CLASS, DistanceChipItems } from './distance-chips.client';
import { PriceRange } from './price-range.client';

const SORTS = [
  { key: 'sort_recent', by: null, order: null },
  { key: 'sort_date', by: 'race_date', order: 'asc' },
  { key: 'sort_price', by: 'price', order: 'asc' },
] as const;

/**
 * Todo el filtrado en una sola tarjeta: buscador, una fila de pastillas (orden y distancias) y, bajo
 * «Filtros», ciudad y precio. Lo activo se resume debajo y se borra de golpe. Todo vive en la URL.
 */
export function DorsalSearch() {
  const t = useTranslations('filters');
  const [q, setQ] = useQueryStates(FILTER_PARSERS);

  const nameRef = useTypedBeforeHydration<HTMLInputElement>(q.race_name ?? '', (race_name) => {
    void setQ({ race_name, page: null });
  });
  const locationRef = useTypedBeforeHydration<HTMLInputElement>(q.location ?? '', (location) => {
    void setQ({ location, page: null });
  });

  const applied = [
    q.location ? { id: 'location', label: q.location, clear: { location: null } } : null,
    q.price_min != null
      ? { id: 'price_min', label: t('from', { value: q.price_min }), clear: { price_min: null } }
      : null,
    q.price_max != null
      ? { id: 'price_max', label: t('to', { value: q.price_max }), clear: { price_max: null } }
      : null,
  ].filter((pill) => pill !== null);
  const [open, setOpen] = useState(applied.length > 0);
  const anyActive = applied.length > 0 || Boolean(q.distance?.length) || Boolean(q.sort_by);

  return (
    <section
      aria-label={t('title')}
      className="space-y-3 rounded-lg border-2 border-border bg-bg-card p-3"
    >
      <div className="flex gap-2">
        <div className="relative min-w-0 flex-1">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 size-5 -translate-y-1/2 text-text-muted"
          />
          <input
            ref={nameRef}
            type="search"
            aria-label={t('search_label')}
            placeholder={t('search_label')}
            value={q.race_name ?? ''}
            onChange={(e) => void setQ({ race_name: e.target.value || null, page: null })}
            className="min-h-12 w-full rounded-lg border-2 border-border bg-bg-primary pl-10 pr-3 text-lg placeholder:text-text-muted focus:border-accent focus:ring-0"
          />
        </div>
        <button
          type="button"
          aria-expanded={open}
          aria-controls="dorsal-more-filters"
          aria-label={t('title')}
          onClick={() => setOpen((current) => !current)}
          className={cn(
            'flex min-h-12 flex-none items-center gap-2 rounded-lg border-2 px-4 text-sm font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral',
            open ? 'border-text-primary bg-bg-elevated' : 'border-border hover:border-border-hover',
          )}
        >
          <SlidersHorizontal aria-hidden="true" className="size-4" />
          <span className="hidden sm:inline">{t('title')}</span>
          {applied.length > 0 ? (
            <span className="rounded-full bg-coral-button px-2 text-on-coral">
              {applied.length}
            </span>
          ) : null}
        </button>
      </div>

      <ScrollRow
        className="-mx-1 flex items-center gap-2 p-1 lg:flex-wrap lg:overflow-visible"
        previousLabel={t('scroll_previous')}
        nextLabel={t('scroll_next')}
      >
        <fieldset className="contents">
          <legend className="sr-only">{t('sort_label')}</legend>
          {SORTS.map((sort) => {
            const active = (q.sort_by ?? null) === sort.by;
            return (
              <button
                key={sort.key}
                type="button"
                aria-pressed={active}
                onClick={() => void setQ({ sort_by: sort.by, sort_order: sort.order, page: null })}
                className={cn(
                  CHIP_CLASS,
                  active
                    ? 'border-text-primary bg-text-primary text-bg-primary'
                    : 'border-border text-text-secondary hover:border-border-hover',
                )}
              >
                {t(sort.key)}
              </button>
            );
          })}
        </fieldset>
        <span aria-hidden="true" className="h-7 w-px flex-none bg-border" />
        <fieldset className="contents">
          <legend className="sr-only">{t('distance_label')}</legend>
          <DistanceChipItems
            value={(q.distance ?? []) as Distance[]}
            onChange={(next) => void setQ({ distance: next.length ? next : null, page: null })}
          />
        </fieldset>
      </ScrollRow>

      {open ? (
        <div
          id="dorsal-more-filters"
          className="grid gap-4 border-t-2 border-border pt-3 sm:grid-cols-2"
        >
          <div className="space-y-1.5">
            <Label htmlFor="location">{t('location_label')}</Label>
            <Input
              ref={locationRef}
              id="location"
              value={q.location ?? ''}
              placeholder={t('location_placeholder')}
              onChange={(e) => void setQ({ location: e.target.value || null, page: null })}
            />
          </div>
          <div className="space-y-1.5">
            <Label>{t('price_label')}</Label>
            <PriceRange
              min={q.price_min ?? undefined}
              max={q.price_max ?? undefined}
              onChange={({ min, max }) =>
                void setQ({ price_min: min ?? null, price_max: max ?? null, page: null })
              }
            />
          </div>
        </div>
      ) : null}

      {anyActive ? (
        <div className="flex flex-wrap items-center gap-2">
          {applied.map((pill) => (
            <button
              key={pill.id}
              type="button"
              aria-label={t('remove', { name: pill.label })}
              onClick={() => void setQ({ ...pill.clear, page: null })}
              className="flex min-h-9 items-center gap-2 rounded-full bg-text-primary px-3 text-sm font-bold text-bg-primary"
            >
              {pill.label}
              <X className="size-4" aria-hidden="true" />
            </button>
          ))}
          <button
            type="button"
            onClick={() =>
              void setQ({
                race_name: null,
                distance: null,
                location: null,
                price_min: null,
                price_max: null,
                sort_by: null,
                sort_order: null,
                page: null,
              })
            }
            className="ml-auto min-h-9 px-2 text-sm font-bold text-accent hover:underline"
          >
            {t('clear')}
          </button>
        </div>
      ) : null}
    </section>
  );
}
