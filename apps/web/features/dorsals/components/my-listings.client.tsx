'use client';
import { Button } from '@/components/ui/button';
import { WithdrawListing } from '@/features/dorsals/components/withdraw-listing.client';
import { useMyListings } from '@/features/dorsals/hooks/use-my-listings';
import { formatRaceDate } from '@/i18n/format-date';
import { cn } from '@/lib/utils';
import { formatPrice } from '@dorsal/domain';
import type { MyListing } from '@dorsal/schemas';
import { todayIsoDate } from '@dorsal/schemas';
import { useLocale, useTranslations } from 'next-intl';
import Link from 'next/link';

type State =
  | 'pending_payment'
  | 'accept'
  | 'upload'
  | 'waiting'
  | 'dispute'
  | 'published'
  | 'expired'
  | 'draft'
  | 'cancelled'
  | 'reserved';

/** En estos estados el vendedor tiene que hacer algo. */
const NEEDS_ACTION: State[] = ['accept', 'upload'];

function listingState({ status, transaction_status, race_date }: MyListing): State {
  switch (transaction_status) {
    case 'PENDING_PAYMENT':
      return 'pending_payment';
    case 'PAYMENT_RECEIVED':
      return 'accept';
    case 'TRANSFER_IN_PROGRESS':
      return 'upload';
    case 'TRANSFER_SUBMITTED':
      return 'waiting';
    case 'IN_DISPUTE':
      return 'dispute';
  }
  if (status === 'draft' || status === 'cancelled' || status === 'reserved') return status;
  return race_date && race_date < todayIsoDate() ? 'expired' : 'published';
}

function Row({ item }: { item: MyListing }) {
  const t = useTranslations('listings');
  const steps = useTranslations('next_step.seller');
  const locale = useLocale();
  const state = listingState(item);
  const action = NEEDS_ACTION.includes(state);
  // Una reserva sin pagar todavía no es una venta, y la ficha pública solo existe si está publicado.
  const href =
    item.transaction_id && state !== 'pending_payment'
      ? `/compra/${item.transaction_id}`
      : state === 'published' || state === 'expired'
        ? `/dorsales/${item.id}`
        : null;

  return (
    <li
      className={cn(
        'flex flex-col gap-3 rounded-lg border border-l-4 border-border bg-bg-card p-4 sm:flex-row sm:items-center sm:justify-between',
        action && 'border-l-coral',
      )}
    >
      <div className="min-w-0">
        <p className="flex flex-wrap items-center gap-2 font-semibold">
          {item.race_name || t('unnamed_race')}
          {state === 'draft' ? (
            <span className="rounded-full border border-border bg-bg-elevated px-2 py-0.5 text-xs font-bold uppercase text-text-secondary">
              {t('draft_badge')}
            </span>
          ) : null}
        </p>
        <p className="text-sm text-text-secondary">
          {[
            item.race_date ? formatRaceDate(item.race_date, locale) : null,
            item.location,
            item.price_amount === null ? null : formatPrice(item.price_amount),
          ]
            .filter(Boolean)
            .join(' · ')}
        </p>
        <p className={cn('mt-2 text-sm font-bold', action && 'text-accent')}>
          {item.transaction_status ? steps(item.transaction_status) : t(`state.${state}`)}
        </p>
        <p className="text-sm text-text-secondary">{t(`hint.${state}`)}</p>
      </div>
      <div className="flex shrink-0 flex-wrap gap-2">
        {/* Con una operación en curso el anuncio ya no se puede cambiar. */}
        {!item.transaction_id && ['published', 'draft', 'expired'].includes(state) ? (
          <Button asChild size="sm" variant={state === 'draft' ? 'default' : 'outline'}>
            <Link href={`/vender?editar=${item.id}`}>
              {t(state === 'draft' ? 'continue' : 'edit')}
            </Link>
          </Button>
        ) : null}
        {!item.transaction_id && ['published', 'draft', 'expired'].includes(state) ? (
          <WithdrawListing
            id={item.id}
            raceName={item.race_name || t('unnamed_race')}
            draft={state === 'draft'}
          />
        ) : null}
        {href ? (
          <Button asChild size="sm" variant={action ? 'default' : 'outline'}>
            <Link href={href}>{t(item.transaction_id ? 'open_sale' : 'view')}</Link>
          </Button>
        ) : null}
      </div>
    </li>
  );
}

export function MyListings() {
  const t = useTranslations('listings');
  const listings = useMyListings();
  const items = [...(listings.data?.items ?? [])].sort(
    (a, b) =>
      Number(NEEDS_ACTION.includes(listingState(b))) -
      Number(NEEDS_ACTION.includes(listingState(a))),
  );

  if (listings.isError && !listings.data) {
    return (
      <div role="alert" className="rounded-lg border border-red-500/40 bg-red-500/10 p-5 text-sm">
        {t('load_error')}
      </div>
    );
  }
  if (!listings.data) {
    return (
      <div className="rounded-lg border border-border bg-bg-card p-5 text-sm text-text-secondary">
        {t('loading')}
      </div>
    );
  }
  if (!items.length) {
    return (
      <div className="space-y-4 rounded-lg border-2 border-dashed border-border p-5 text-sm">
        <p className="text-text-secondary">{t('empty')}</p>
        <Button asChild size="sm">
          <Link href="/vender">{t('sell')}</Link>
        </Button>
      </div>
    );
  }
  return (
    <ul className="space-y-3">
      {items.map((item) => (
        <Row key={item.id} item={item} />
      ))}
    </ul>
  );
}
