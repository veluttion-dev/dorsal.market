import { ContactForm } from '@/features/contact/components/contact-form.client';
import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('meta');
  return { title: t('contact_title'), alternates: { canonical: '/contacto' } };
}

export default async function ContactoPage() {
  const t = await getTranslations('contact');
  return (
    <main className="container mx-auto max-w-2xl px-4 py-12">
      <h1 className="display text-5xl sm:text-6xl">{t('title')}</h1>
      <p className="mb-8 mt-3 text-text-secondary">{t('intro')}</p>
      <ContactForm />
    </main>
  );
}
