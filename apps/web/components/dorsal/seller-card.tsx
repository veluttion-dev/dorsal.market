import { MedalRating, formatRating } from '@/components/rating/medal-rating';
import type { PublicUserProfile } from '@dorsal/schemas';
import { getLocale, getTranslations } from 'next-intl/server';
import Link from 'next/link';

export async function SellerCard({
  seller,
  fallbackName,
}: {
  seller: PublicUserProfile | null;
  fallbackName: string | null;
}) {
  const t = await getTranslations('seller_card');
  const tRating = await getTranslations('rating');
  const locale = await getLocale();
  const displayName = seller?.full_name ?? fallbackName ?? t('fallback');

  return (
    <div className="rounded-lg border border-border bg-bg-card p-5">
      <h3 className="mb-3 text-sm font-semibold text-text-secondary">{t('label')}</h3>
      <div className="flex items-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-full bg-bg-elevated text-lg font-bold">
          {seller?.avatar_url ? (
            <img src={seller.avatar_url} alt="" className="h-full w-full object-cover" />
          ) : (
            displayName.slice(0, 1).toUpperCase()
          )}
        </div>
        <div>
          <p className="font-semibold">{displayName}</p>
          {seller && (
            <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-text-secondary">
              <MedalRating
                size="sm"
                value={seller.avg_rating_seller}
                label={
                  seller.avg_rating_seller === null
                    ? tRating('none')
                    : tRating('aria', { value: formatRating(seller.avg_rating_seller, locale) })
                }
              />
              <p>
                {seller.avg_rating_seller === null
                  ? tRating('none')
                  : formatRating(seller.avg_rating_seller, locale)}{' '}
                · {t('sales', { count: seller.total_sales })}
              </p>
            </div>
          )}
        </div>
      </div>
      {seller ? (
        <Link
          href={`/usuarios/${seller.id}`}
          className="mt-3 inline-flex min-h-11 items-center text-sm font-bold underline underline-offset-4"
        >
          {t('see_reviews')}
        </Link>
      ) : null}
    </div>
  );
}
