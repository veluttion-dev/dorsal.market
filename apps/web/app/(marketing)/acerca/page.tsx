import { Button } from '@/components/ui/button';
import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import Link from 'next/link';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('meta');
  return {
    alternates: { canonical: '/acerca' },
    title: t('about_title'),
    description: t('about_description'),
  };
}

const SAFEGUARDS = ['custody', 'proof', 'deadlines', 'disputes', 'stripe'] as const;

export default async function AcercaPage() {
  const t = await getTranslations('about');

  return (
    <main className="container mx-auto max-w-3xl px-4 py-12">
      <p className="text-xs font-semibold uppercase tracking-wider text-accent">{t('eyebrow')}</p>
      <h1 className="display mt-2 text-5xl sm:text-6xl">{t('title')}</h1>
      <p className="mt-3 text-lg text-text-secondary">{t('intro')}</p>

      <section aria-labelledby="seguridad" className="mt-12 scroll-mt-24">
        <h2 id="seguridad" className="text-2xl font-bold">
          {t('safety_title')}
        </h2>
        <p className="mt-2 text-text-secondary">{t('safety_intro')}</p>
        <ul className="mt-5 space-y-4">
          {SAFEGUARDS.map((key) => (
            <li key={key} className="rounded-lg border-2 border-border bg-bg-card p-4">
              <h3 className="font-bold">{t(`safeguard_${key}_title`)}</h3>
              <p className="mt-1 text-text-secondary">{t(`safeguard_${key}_body`)}</p>
            </li>
          ))}
        </ul>
        <p className="mt-5 text-text-secondary">{t('limits')}</p>
      </section>

      <section aria-labelledby="tarifas" className="mt-12 scroll-mt-24">
        <h2 id="tarifas" className="text-2xl font-bold">
          {t('fees_title')}
        </h2>
        <p className="mt-2 text-lg font-bold">{t('fees_now')}</p>
        <p className="mt-2 text-text-secondary">{t('fees_detail')}</p>
      </section>

      <div className="mt-12 flex flex-wrap gap-3">
        <Button asChild>
          <Link href="/faq">{t('cta_faq')}</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/guias/comprar">{t('cta_buy')}</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/guias/vender">{t('cta_sell')}</Link>
        </Button>
      </div>
    </main>
  );
}
