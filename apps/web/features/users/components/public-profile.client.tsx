'use client';
import { UserAvatar } from '@/components/layout/user-avatar';
import { MedalRating, formatRating } from '@/components/rating/medal-rating';
import { ReviewList } from '@/features/users/components/review-list.client';
import { usePublicProfile } from '@/features/users/hooks/use-public-profile';
import { useLocale, useTranslations } from 'next-intl';

/** Lo que cualquiera puede ver de un usuario antes de comprarle o venderle. */
export function PublicProfile({ userId }: { userId: string }) {
  const t = useTranslations('public_profile');
  const tRating = useTranslations('rating');
  const locale = useLocale();
  const profile = usePublicProfile(userId);

  if (profile.isPending) {
    return <p className="text-sm text-text-secondary">{tRating('loading')}</p>;
  }
  if (!profile.data) {
    return <p role="alert">{t('not_found')}</p>;
  }

  const user = profile.data;
  const name = user.full_name ?? t('fallback');
  const roles = [
    {
      title: t('as_seller'),
      average: user.avg_rating_seller,
      detail: tRating('sales', { count: user.total_sales }),
    },
    {
      title: t('as_buyer'),
      average: user.avg_rating_buyer,
      detail: tRating('purchases', { count: user.total_purchases }),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <UserAvatar user={{ name, image: user.avatar_url ?? null }} className="h-20 w-20 text-xl" />
        <h1 className="display text-4xl sm:text-5xl">{name}</h1>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        {roles.map(({ title, average, detail }) => (
          <section key={title} className="rounded-lg border border-border bg-bg-card p-5">
            <h2 className="text-sm font-semibold text-text-secondary">{title}</h2>
            <p className="display mt-2 text-4xl">
              {average === null ? '—' : formatRating(average, locale)}
            </p>
            <MedalRating
              className="mt-2"
              value={average}
              label={
                average === null
                  ? tRating('none')
                  : tRating('aria', { value: formatRating(average, locale) })
              }
            />
            <p className="mt-2 text-sm text-text-secondary">{detail}</p>
          </section>
        ))}
      </div>
      <section>
        <h2 className="display text-3xl">{t('comments_title')}</h2>
        <ReviewList userId={userId} />
      </section>
    </div>
  );
}
