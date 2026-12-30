import { Button } from '@/components/ui/button';
import { RaceCalendar } from '@/features/calendar/components/race-calendar.client';
import { getCalendarYears, getRaces } from '@/features/calendar/server/get-races';
import { cn } from '@/lib/utils';
import { MapPin } from 'lucide-react';
import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';

type Params = { params: Promise<{ year: string }> };

export function generateStaticParams() {
  return getCalendarYears().map((year) => ({ year: String(year) }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { year } = await params;
  const t = await getTranslations('meta');
  return {
    title: t('calendar_title', { year }),
    description: t('calendar_description', { year }),
    alternates: { canonical: `/calendario/${year}` },
  };
}

export default async function CalendarioYearPage({ params }: Params) {
  const { year: rawYear } = await params;
  const year = Number(rawYear);
  const races = getRaces(year);
  if (!races) notFound();

  const t = await getTranslations('calendar');
  const tNearby = await getTranslations('nearby');
  const years = getCalendarYears();

  return (
    <main className="container mx-auto max-w-6xl space-y-6 px-4 py-10">
      <header>
        <p className="text-xs font-semibold uppercase tracking-wider text-accent">{t('eyebrow')}</p>
        <h1 className="display mt-2 text-5xl sm:text-6xl">{t('title', { year })}</h1>
        <p className="mt-3 text-lg text-text-secondary">{t('intro')}</p>
        <Button asChild className="mt-4">
          <Link href="/calendario/cerca">
            <MapPin aria-hidden="true" />
            {tNearby('cta')}
          </Link>
        </Button>
        {years.length > 1 ? (
          <nav aria-label={t('years_label')} className="mt-4 flex gap-2">
            {years.map((value) => (
              <Link
                key={value}
                href={`/calendario/${value}`}
                aria-current={value === year ? 'page' : undefined}
                className={cn(
                  'min-h-11 rounded-full border-2 px-4 py-2 font-mono text-sm font-bold',
                  value === year
                    ? 'border-text-primary bg-text-primary text-bg-primary'
                    : 'border-border',
                )}
              >
                {value}
              </Link>
            ))}
          </nav>
        ) : null}
      </header>

      <Suspense>
        <RaceCalendar races={races} />
      </Suspense>

      <p className="text-sm text-text-muted">{t('disclaimer')}</p>
    </main>
  );
}
