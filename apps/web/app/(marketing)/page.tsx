import { DorsalCard } from '@/components/dorsal/dorsal-card';
import { DorsalGrid } from '@/components/dorsal/dorsal-grid';
import { Button } from '@/components/ui/button';
import { type RawSearchParams, toSearchParams } from '@/features/dorsals/lib/search-params';
import { searchDorsals } from '@/features/dorsals/server/search';
import { EscrowGuide } from '@/features/home/components/escrow-guide.client';
import { Intro } from '@/features/home/components/intro.client';
import { cn } from '@/lib/utils';
import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import Link from 'next/link';
import { redirect } from 'next/navigation';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('meta');
  return {
    title: { absolute: t('home_title') },
    description: t('home_description'),
    alternates: { canonical: '/' },
  };
}

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<RawSearchParams>;
}) {
  // El listado vivía aquí: los enlaces con filtros siguen funcionando.
  const query = toSearchParams(await searchParams).toString();
  if (query) redirect(`/dorsales?${query}`);

  const t = await getTranslations('home');
  const latest = await searchDorsals({ page_size: 4 }).catch(() => null);
  // El más reciente cuelga junto al titular; los demás, debajo.
  const [featured, ...others] = latest?.items ?? [];
  const listed = others.length > 0 ? others : featured ? [featured] : [];

  return (
    <main>
      <Intro />

      <header className="container mx-auto grid items-center gap-12 px-4 py-10 sm:py-14 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <div className="space-y-6">
          {/* «testimoni» o «testemuña» no caben al cuerpo de «testigo». */}
          <h1
            className={cn(
              'display',
              t('title_highlight').length > 7
                ? 'text-6xl sm:text-8xl xl:text-9xl'
                : 'text-7xl sm:text-9xl lg:text-[10rem]',
            )}
          >
            {t('title_start')}{' '}
            <em className="block not-italic text-accent">{t('title_highlight')}</em>
          </h1>
          <p className="max-w-xl text-xl">{t('lead')}</p>
          <search>
            <form
              action="/dorsales"
              className="flex max-w-xl gap-2 rounded-lg border-2 border-border bg-bg-card p-1.5 focus-within:border-accent"
            >
              <input
                type="search"
                name="race_name"
                aria-label={t('search_label')}
                placeholder={t('search_label')}
                className="min-h-11 min-w-0 flex-1 border-0 bg-transparent px-3 text-lg placeholder:text-text-muted focus:ring-0"
              />
              <Button type="submit" className="h-11 px-6">
                {t('search')}
              </Button>
            </form>
          </search>
          <p className="flex flex-wrap gap-x-6 gap-y-2 font-bold underline underline-offset-4">
            <Link href="/vender" className="inline-flex min-h-11 items-center">
              {t('sell_mine')} →
            </Link>
            <a href="#como-funciona" className="inline-flex min-h-11 items-center">
              {t('money_link')} ↓
            </a>
          </p>
        </div>
        {featured ? (
          <div className="hidden w-full max-w-sm justify-self-end lg:block">
            <DorsalCard dorsal={featured} transition={false} />
          </div>
        ) : null}
      </header>

      <EscrowGuide />

      <section className="container mx-auto space-y-6 px-4 py-12">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 className="display text-5xl">{t('latest')}</h2>
          <Link href="/dorsales" className="inline-flex min-h-11 items-center underline">
            {t('see_all')} →
          </Link>
        </div>
        {listed.length > 0 ? (
          <DorsalGrid items={listed} />
        ) : latest ? (
          <p className="rounded-lg border-2 border-dashed border-border p-8 text-center">
            {t('empty')}
          </p>
        ) : null}
      </section>

      <section className="container mx-auto space-y-12 px-4 pb-6">
        <p className="rounded-lg border-2 border-dashed border-accent p-5">
          <strong>{t('warning_strong')}</strong> {t('warning')}
        </p>
        <div className="space-y-4">
          <h2 className="display text-5xl">{t('closing_title')}</h2>
          <p>{t('closing_fee')}</p>
          <Button asChild className="h-12 px-8 text-base">
            <Link href="/vender">{t('closing_cta')}</Link>
          </Button>
        </div>
      </section>
    </main>
  );
}
