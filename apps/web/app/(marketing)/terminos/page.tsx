import { LegalPage } from '@/components/layout/legal-page';
import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('terms');
  return { title: t('title'), alternates: { canonical: '/terminos' } };
}

export default async function TerminosPage() {
  const t = await getTranslations('terms');
  return (
    <LegalPage
      title={t('title')}
      sections={[
        { id: 'servicio', title: t('service_title'), body: <p>{t('service')}</p> },
        {
          id: 'custodia',
          title: t('escrow_title'),
          body: (
            <ul className="list-disc space-y-1 pl-5">
              <li>{t('reservation')}</li>
              <li>{t('seller_deadline')}</li>
              <li>{t('buyer_deadline')}</li>
            </ul>
          ),
        },
        { id: 'disputas', title: t('disputes_title'), body: <p>{t('disputes')}</p> },
        { id: 'cesion', title: t('transfer_title'), body: <p>{t('transfer')}</p> },
        { id: 'condiciones', title: t('price_title'), body: <p>{t('price')}</p> },
        { id: 'ley', title: t('law_title'), body: <p>{t('law')}</p> },
      ]}
    />
  );
}
