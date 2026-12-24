import { Button } from '@/components/ui/button';
import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import Link from 'next/link';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('meta');
  return {
    alternates: { canonical: '/faq' },
    title: t('faq_title'),
    description: t('faq_description'),
  };
}

const QUESTIONS = [
  'cost',
  'money',
  'seller_no_transfer',
  'dispute',
  'race_allows',
  'seller_data',
  'payout',
  'alerts',
] as const;

export default async function FaqPage() {
  const t = await getTranslations('faq');

  return (
    <main className="container mx-auto max-w-3xl px-4 py-12">
      <p className="text-xs font-semibold uppercase tracking-wider text-accent">{t('eyebrow')}</p>
      <h1 className="display mt-2 text-5xl sm:text-6xl">{t('title')}</h1>
      <p className="mt-3 text-lg text-text-secondary">{t('intro')}</p>

      {/* `details` nativo: se abre con teclado (Enter/Espacio) y lo leen los lectores de pantalla. */}
      <div className="mt-10 space-y-3">
        {QUESTIONS.map((key) => (
          <details
            key={key}
            className="group rounded-lg border-2 border-border bg-bg-card p-4 open:border-coral"
          >
            <summary className="cursor-pointer list-none font-bold marker:hidden [&::-webkit-details-marker]:hidden">
              <span className="flex items-start justify-between gap-4">
                {t(`q_${key}`)}
                <span
                  aria-hidden="true"
                  className="font-led text-2xl leading-none text-coral transition-transform group-open:rotate-45"
                >
                  +
                </span>
              </span>
            </summary>
            <p className="mt-3 text-text-secondary">{t(`a_${key}`)}</p>
          </details>
        ))}
      </div>

      <p className="mt-10 text-text-secondary">{t('more')}</p>
      <div className="mt-4 flex flex-wrap gap-3">
        <Button asChild>
          <Link href="/contacto">{t('cta_contact')}</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/acerca">{t('cta_about')}</Link>
        </Button>
      </div>
    </main>
  );
}
