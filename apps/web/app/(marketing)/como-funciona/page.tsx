import { Button } from '@/components/ui/button';
import { EscrowGuide } from '@/features/home/components/escrow-guide.client';
import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import Link from 'next/link';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('meta');
  return {
    alternates: { canonical: '/como-funciona' },
    title: t('how_title'),
    description: t('how_description'),
  };
}

const STEPS = [0, 1, 2, 3, 4] as const;
const CASES = ['no_transfer', 'dispute', 'no_answer', 'race_forbids'] as const;

export default async function HowItWorksPage() {
  const t = await getTranslations('how_it_works');
  const escrow = await getTranslations('escrow');

  return (
    <main>
      <header className="container mx-auto max-w-3xl px-4 py-12">
        <p className="text-xs font-semibold uppercase tracking-wider text-accent">{t('eyebrow')}</p>
        <h1 className="display mt-2 text-5xl sm:text-6xl">{t('title')}</h1>
        <p className="mt-3 text-lg text-text-secondary">{t('intro')}</p>
      </header>

      <EscrowGuide />

      <section className="container mx-auto max-w-3xl px-4 py-12">
        <h2 className="display text-4xl">{t('steps_title')}</h2>
        <ol className="mt-8 space-y-8">
          {STEPS.map((index) => (
            <li key={index} className="border-l-4 border-coral pl-5">
              <p className="font-mono text-xs font-bold text-accent">
                {escrow('step', { n: index + 1 })}
              </p>
              <h3 className="text-xl font-bold">{escrow(`s${index}_title`)}</h3>
              <p className="mt-2">{escrow(`s${index}_detail`)}</p>
              <dl className="mt-3 grid gap-3 sm:grid-cols-2">
                {(['buyer', 'seller'] as const).map((role) => (
                  <div key={role} className="rounded-lg border border-border bg-bg-card p-3">
                    <dt className="text-xs font-bold uppercase text-accent">{t(`role_${role}`)}</dt>
                    <dd className="mt-1 text-sm text-text-secondary">{t(`s${index}_${role}`)}</dd>
                  </div>
                ))}
              </dl>
            </li>
          ))}
        </ol>
      </section>

      <section className="container mx-auto max-w-3xl px-4 pb-12">
        <h2 className="display text-4xl">{t('cases_title')}</h2>
        <div className="mt-6 space-y-3">
          {CASES.map((key) => (
            <div key={key} className="rounded-lg border-2 border-border bg-bg-card p-4">
              <h3 className="font-bold">{t(`case_${key}_title`)}</h3>
              <p className="mt-1 text-text-secondary">{t(`case_${key}_body`)}</p>
            </div>
          ))}
        </div>

        <div className="mt-10 flex flex-wrap gap-3">
          <Button asChild size="lg">
            <Link href="/dorsales">{t('cta_buy')}</Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link href="/vender">{t('cta_sell')}</Link>
          </Button>
        </div>
        <p className="mt-6 flex flex-wrap gap-x-6 gap-y-2 font-bold underline underline-offset-4">
          <Link href="/guias/comprar">{t('guide_buy')}</Link>
          <Link href="/guias/vender">{t('guide_sell')}</Link>
          <Link href="/faq">{t('faq')}</Link>
        </p>
      </section>
    </main>
  );
}
