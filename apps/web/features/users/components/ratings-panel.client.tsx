'use client';
import { MedalRating, formatRating } from '@/components/rating/medal-rating';
import { ReviewList } from '@/features/users/components/review-list.client';
import { useMe } from '@/features/users/hooks/use-me';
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

/** Las valoraciones del propio usuario. */
export function RatingsPanel() {
  const t = useTranslations('rating');
  const me = useMe();
  const profile = usePublicProfile(me.data?.id);

  if (me.isLoading || profile.isLoading) {
    return <p className="text-sm text-text-secondary">{t('loading')}</p>;
  }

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
        <h2 className="display text-3xl">{t('comments_title')}</h2>
        <p className="mt-1 text-sm text-text-secondary">{t('comments_body')}</p>
        <ReviewList userId={me.data?.id} />
      </section>
    </div>
  );
}
