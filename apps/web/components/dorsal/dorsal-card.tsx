'use client';
import { MedalRating, formatRating } from '@/components/rating/medal-rating';
import { daysUntilRace } from '@/features/dorsals/lib/days-left';
import { distanceLabel } from '@/features/dorsals/lib/distances';
import { formatRaceDate } from '@/i18n/format-date';
import { cn } from '@/lib/utils';
import { formatPrice } from '@dorsal/domain';
import type { DorsalStatus, DorsalSummary } from '@dorsal/schemas';
import { useLocale, useTranslations } from 'next-intl';
import Link from 'next/link';
import { Bib } from './bib';
import { BibTransition } from './bib-transition.client';

export const STATUS_BADGE: Record<DorsalStatus, { className: string }> = {
  published: { className: 'bg-olive-subtle text-olive' },
  reserved: { className: 'bg-bg-elevated text-text-secondary' },
  sold: { className: 'bg-bg-elevated text-text-muted' },
  draft: { className: 'bg-bg-elevated text-text-secondary' },
  cancelled: { className: 'bg-bg-elevated text-text-muted' },
};

// El listado del back no trae número, talla ni cajón: el protagonista es la distancia.
export function DorsalCard({
  dorsal,
  transition = true,
  seller,
}: {
  dorsal: DorsalSummary;
  /** Reputación del vendedor. El listado del back no la trae; la usa la vista previa de «Vender». */
  seller?: { average: number | null; sales: number } | undefined;
  /** Falso si el mismo dorsal puede salir dos veces en la página. */
  transition?: boolean;
}) {
  const t = useTranslations('dorsals');
  const tRating = useTranslations('rating');
  const tDistance = useTranslations('distance');
  const locale = useLocale();
  // La vista previa de «Publicar» llega sin distancia hasta que se elige.
  const distance = dorsal.distance ? distanceLabel(dorsal.distance, tDistance) : '—';
  const days = daysUntilRace(dorsal.race_date);

  const bib = (
    <Bib band={dorsal.race_name} distance={dorsal.distance}>
      <p
        className={cn(
          'display px-3 pt-3 text-center',
          // «Triatlón» o «Caminata» no caben al cuerpo de «21K».
          distance.length > 5 ? 'py-3 text-6xl' : 'text-8xl',
        )}
      >
        {distance}
      </p>
      <p className="truncate px-6 pb-3 pt-1 text-center font-mono text-xs">
        {formatRaceDate(dorsal.race_date, locale)} · {dorsal.location}
      </p>
      {dorsal.status !== 'published' ? (
        <p className="pb-2 text-center text-xs font-bold uppercase">
          {t(`status.${dorsal.status}`)}
        </p>
      ) : null}
      {days !== null ? (
        <p className="mx-3 flex items-baseline justify-between rounded-sm bg-ink px-3 py-2 font-mono text-xs uppercase text-led">
          <span>{t('days_before')}</span>
          <span className="font-led text-3xl font-black">{days}</span>
          <span>{t('days_after')}</span>
        </p>
      ) : null}
      {seller ? (
        <p className="mx-3 mt-3 flex items-center justify-between gap-2 text-xs">
          <MedalRating
            size="sm"
            value={seller.average}
            label={
              seller.average === null
                ? tRating('none')
                : tRating('aria', { value: formatRating(seller.average, locale) })
            }
          />
          <span className="font-mono">
            {seller.average === null
              ? tRating('none')
              : `${formatRating(seller.average, locale)} · ${tRating('sales', { count: seller.sales })}`}
          </span>
        </p>
      ) : null}
      <p className="mx-3 mt-3 flex items-center justify-between gap-2 border-t-2 border-dashed border-ink px-5 pb-8 pt-2">
        <span className="font-mono text-xs">{t('payment_escrow')}</span>
        <span className="display text-4xl">{formatPrice(dorsal.price_amount)}</span>
      </p>
    </Bib>
  );

  return (
    <Link
      href={`/dorsales/${dorsal.id}`}
      className="block rounded-lg transition-transform duration-200 hover:-translate-y-1.5 hover:-rotate-1 motion-reduce:transform-none"
    >
      {transition ? <BibTransition id={dorsal.id}>{bib}</BibTransition> : bib}
    </Link>
  );
}
