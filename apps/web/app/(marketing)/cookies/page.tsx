import { LegalPage } from '@/components/layout/legal-page';
import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('cookie_policy');
  return { title: t('title'), alternates: { canonical: '/cookies' } };
}

export default async function CookiesPage() {
  const t = await getTranslations('cookie_policy');
  return (
    <LegalPage
      title={t('title')}
      sections={[
        { id: 'propias', title: t('own_title'), body: <p>{t('own')}</p> },
        { id: 'terceros', title: t('third_title'), body: <p>{t('third')}</p> },
        {
          id: 'navegador',
          title: t('browser_title'),
          body: (
            <ul className="list-disc space-y-1 pl-5">
              <li>{t('theme')}</li>
              <li>{t('reservation')}</li>
              <li>{t('draft')}</li>
              <li>{t('intro')}</li>
            </ul>
          ),
        },
        { id: 'analitica', title: t('analytics_title'), body: <p>{t('analytics')}</p> },
      ]}
    />
  );
}
