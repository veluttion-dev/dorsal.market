'use client';
import { MedalRating, formatRating } from '@/components/rating/medal-rating';
import { useMe } from '@/features/users/hooks/use-me';
import { useMyReviews } from '@/features/users/hooks/use-my-reviews';
import { usePublicProfile } from '@/features/users/hooks/use-public-profile';
import { useLocale, useTranslations } from 'next-intl';

function Summary({
  title,
  average,
  detail,
}: {
  title: string;
  average: number | null;
  detail: string;
}) {
  const t = useTranslations('rating');
  const locale = useLocale();

  return (
    <section className="rounded-lg border border-border bg-bg-card p-5">
      <h2 className="text-sm font-semibold text-text-secondary">{title}</h2>
      <p className="display mt-2 text-5xl">
        {average === null ? '—' : formatRating(average, locale)}
      </p>
      <MedalRating
        className="mt-2"
        size="lg"
        value={average}
        label={average === null ? t('none') : t('aria', { value: formatRating(average, locale) })}
      />
      <p className="mt-2 text-sm text-text-secondary">{average === null ? t('none') : detail}</p>
    </section>
  );
}

/**
 * Las valoraciones del propio usuario. Los comentarios solo se enseñan aquí: en el resto de la web
 * (ficha del dorsal, tarjetas) se ve únicamente la media de medallas.
 */
export function RatingsPanel() {
  const t = useTranslations('rating');
  const locale = useLocale();
  const me = useMe();
  const profile = usePublicProfile(me.data?.id);
  const reviews = useMyReviews(me.data?.id);

  if (me.isLoading || profile.isLoading) {
    return <p className="text-sm text-text-secondary">{t('loading')}</p>;
  }

  const items = reviews.data ?? [];

  return (
    <div className="space-y-6">
      <p className="text-sm text-text-secondary">{t('panel_intro')}</p>
      <div className="grid gap-4 sm:grid-cols-2">
        <Summary
          title={t('as_seller')}
          average={profile.data?.avg_rating_seller ?? null}
          detail={t('sales', { count: profile.data?.total_sales ?? 0 })}
        />
        <Summary
          title={t('as_buyer')}
          average={profile.data?.avg_rating_buyer ?? null}
          detail={t('purchases', { count: profile.data?.total_purchases ?? 0 })}
        />
      </div>

      <section>
        <h2 className="display text-3xl">{t('private_title')}</h2>
        <p className="mt-1 text-sm text-text-secondary">{t('private_body')}</p>
        {reviews.isError ? (
          <p role="alert" className="mt-4 text-sm text-red-500 dark:text-red-400">
            {t('load_error')}
          </p>
        ) : items.length === 0 ? (
          <p className="mt-4 rounded-lg border-2 border-dashed border-border p-6 text-center text-text-secondary">
            {t('empty')}
          </p>
        ) : (
          <ul className="mt-4 space-y-3">
            {items.map((review) => (
              <li key={review.id} className="rounded-lg border border-border bg-bg-card p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <MedalRating
                    value={review.rating}
                    label={t('aria', { value: review.rating })}
                    size="md"
                  />
                  <time
                    dateTime={review.created_at}
                    className="font-mono text-xs text-text-secondary"
                  >
                    {new Intl.DateTimeFormat(locale, { dateStyle: 'medium' }).format(
                      new Date(review.created_at),
                    )}
                  </time>
                </div>
                {review.reviewer_name ? (
                  <p className="mt-2 text-sm font-semibold">{review.reviewer_name}</p>
                ) : null}
                {review.reviewer_role ? (
                  <p className="mt-2 font-mono text-xs uppercase text-text-secondary">
                    {review.reviewer_role === 'buyer' ? t('as_seller') : t('as_buyer')}
                  </p>
                ) : null}
                <p className="mt-2 text-sm">
                  {review.comment ? (
                    review.comment
                  ) : (
                    <span className="text-text-muted">{t('no_comment')}</span>
                  )}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
