'use client';
import { useApi } from '@/lib/api-client';
import type { UsageEventName } from '@dorsal/api-client';
import { useQuery } from '@tanstack/react-query';
import { useSession } from 'next-auth/react';
import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { notFound } from 'next/navigation';

const DAYS = 30;
const FUNNELS = {
  buy: [
    'dorsal_viewed',
    'buy_clicked',
    'checkout_profile_missing',
    'profile_saved',
    'checkout_started',
    'payment_confirmed',
  ],
  publish: [
    'publish_started',
    'publish_step_photo',
    'publish_step_race',
    'publish_step_items',
    'publish_step_price',
    'published',
  ],
} as const satisfies Record<string, readonly UsageEventName[]>;

/** Cuántas veces se ha dado cada paso de la compra y de la publicación, sin datos de nadie. */
export default function UsagePage() {
  const t = useTranslations('usage');
  const api = useApi();
  const { data: session, status } = useSession();
  const summary = useQuery({
    queryKey: ['admin', 'usage', DAYS],
    queryFn: () => api.usage.getSummary(DAYS),
    enabled: Boolean(session?.user?.isAdmin),
  });

  if (status !== 'loading' && !session?.user?.isAdmin) notFound();

  const data = summary.data;

  return (
    <main className="container mx-auto max-w-3xl space-y-6 px-4 py-8">
      <Link href="/admin" className="text-sm font-bold underline underline-offset-4">
        {t('back')}
      </Link>
      <header>
        <h1 className="display text-5xl">{t('title')}</h1>
        <p className="mt-2 text-text-secondary">{t('subtitle', { days: DAYS })}</p>
      </header>
      {summary.isError ? (
        <p role="alert" className="text-sm text-red-500 dark:text-red-400">
          {t('load_error')}
        </p>
      ) : !data ? (
        <p className="text-sm text-text-secondary">{t('loading')}</p>
      ) : (
        <>
          {Object.entries(FUNNELS).map(([funnel, events]) => (
            <section key={funnel} className="rounded-lg border border-border bg-bg-card p-5">
              <h2 className="font-semibold">{t(`funnel_${funnel}`)}</h2>
              <dl className="mt-3 divide-y divide-border">
                {events.map((event) => (
                  <div key={event} className="flex justify-between gap-4 py-2 text-sm">
                    <dt>{t(`event.${event}`)}</dt>
                    <dd className="font-mono font-bold">{data.totals[event] ?? 0}</dd>
                  </div>
                ))}
              </dl>
            </section>
          ))}
          <p className="rounded-lg border border-border bg-bg-card p-5 text-sm">
            {data.median_hours_to_accept === null
              ? t('no_accepts')
              : t('median_accept', { hours: data.median_hours_to_accept })}
          </p>
        </>
      )}
    </main>
  );
}
