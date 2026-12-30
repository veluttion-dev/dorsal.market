'use client';
import { MedalRating } from '@/components/rating/medal-rating';
import { useUserReviews } from '@/features/users/hooks/use-user-reviews';
import { useLocale, useTranslations } from 'next-intl';

/** Los comentarios que ha recibido un usuario. */
export function ReviewList({ userId }: { userId: string | null | undefined }) {
  const t = useTranslations('rating');
  const locale = useLocale();
  const reviews = useUserReviews(userId);
  const items = reviews.data ?? [];

  if (reviews.isError) {
    return (
      <p role="alert" className="mt-4 text-sm text-red-500 dark:text-red-400">
        {t('load_error')}
      </p>
    );
  }
  if (reviews.isPending) {
    return <p className="mt-4 text-sm text-text-secondary">{t('loading')}</p>;
  }
  if (items.length === 0) {
    return (
      <p className="mt-4 rounded-lg border-2 border-dashed border-border p-6 text-center text-text-secondary">
        {t('empty')}
      </p>
    );
  }
  return (
    <ul className="mt-4 space-y-3">
      {items.map((review) => (
        <li key={review.id} className="rounded-lg border border-border bg-bg-card p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <MedalRating
              value={review.rating}
              label={t('aria', { value: review.rating })}
              size="md"
            />
            <time dateTime={review.created_at} className="font-mono text-xs text-text-secondary">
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
  );
}
