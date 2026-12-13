'use client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { FILTER_PARSERS } from '@/features/dorsals/lib/filter-parsers.client';
import { cn } from '@/lib/utils';
import type { Distance } from '@dorsal/schemas';
import { SlidersHorizontal, X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useQueryStates } from 'nuqs';
import { DistanceChips } from './distance-chips.client';
import { PriceRange } from './price-range.client';

const SORTS = [
  { key: 'sort_recent', by: null, order: null },
  { key: 'sort_date', by: 'race_date', order: 'asc' },
  { key: 'sort_price', by: 'price', order: 'asc' },
] as const;

/** Buscador, distancias a la vista y el resto en un panel lateral. Todo vive en la URL. */
export function DorsalSearch() {
  const t = useTranslations('filters');
  const [q, setQ] = useQueryStates(FILTER_PARSERS);

  const applied = [
    q.location ? { id: 'location', label: q.location, clear: { location: null } } : null,
    q.price_min != null
      ? { id: 'price_min', label: t('from', { value: q.price_min }), clear: { price_min: null } }
      : null,
    q.price_max != null
      ? { id: 'price_max', label: t('to', { value: q.price_max }), clear: { price_max: null } }
      : null,
  ].filter((pill) => pill !== null);

  return (
    <div className="space-y-4">
      <div className="flex gap-2 rounded-lg border-2 border-border bg-bg-card p-1.5 focus-within:border-accent">
        <input
          type="search"
          aria-label={t('search_label')}
          placeholder={t('search_label')}
          value={q.race_name ?? ''}
          onChange={(e) => void setQ({ race_name: e.target.value || null, page: null })}
          className="min-h-11 min-w-0 flex-1 border-0 bg-transparent px-3 text-lg placeholder:text-text-muted focus:ring-0"
        />
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="outline" className="h-11">
              <SlidersHorizontal />
              {t('title')}
              {applied.length > 0 ? (
                <span className="rounded-full bg-coral px-2 text-on-coral">{applied.length}</span>
              ) : null}
            </Button>
          </SheetTrigger>
          <SheetContent side="right" className="w-80 max-w-[85vw] space-y-6 overflow-y-auto">
            <SheetTitle className="display text-3xl">{t('title')}</SheetTitle>
            <SheetDescription className="sr-only">{t('mobile_description')}</SheetDescription>
            <div className="space-y-2">
              <Label htmlFor="location">{t('location_label')}</Label>
              <Input
                id="location"
                value={q.location ?? ''}
                placeholder={t('location_placeholder')}
                onChange={(e) => void setQ({ location: e.target.value || null, page: null })}
              />
            </div>
            <div className="space-y-2">
              <Label>{t('price_label')}</Label>
              <PriceRange
                min={q.price_min ?? undefined}
                max={q.price_max ?? undefined}
                onChange={({ min, max }) =>
                  void setQ({ price_min: min ?? null, price_max: max ?? null, page: null })
                }
              />
            </div>
            <div className="flex flex-col gap-2">
              <SheetClose asChild>
                <Button>{t('see_results')}</Button>
              </SheetClose>
              <Button
                variant="ghost"
                onClick={() =>
                  void setQ({ location: null, price_min: null, price_max: null, page: null })
                }
              >
                {t('clear')}
              </Button>
            </div>
          </SheetContent>
        </Sheet>
      </div>

      <DistanceChips
        value={(q.distance ?? []) as Distance[]}
        onChange={(next) => void setQ({ distance: next.length ? next : null, page: null })}
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <ul className="flex flex-wrap gap-2">
          {applied.map((pill) => (
            <li key={pill.id}>
              <button
                type="button"
                aria-label={t('remove', { name: pill.label })}
                onClick={() => void setQ({ ...pill.clear, page: null })}
                className="flex min-h-11 items-center gap-2 rounded-full bg-text-primary px-4 text-sm font-bold text-bg-primary"
              >
                {pill.label}
                <X className="size-4" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
        <fieldset className="ml-auto flex w-full rounded-full border-2 border-border p-0.5 sm:w-auto">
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
                  'min-h-10 flex-1 rounded-full px-2 text-xs font-bold sm:flex-none sm:px-3',
                  active ? 'bg-text-primary text-bg-primary' : 'text-text-secondary',
                )}
              >
                {t(sort.key)}
              </button>
            );
          })}
        </fieldset>
      </div>
    </div>
  );
}
