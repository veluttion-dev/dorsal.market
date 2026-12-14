import { LegalPage } from '@/components/layout/legal-page';
import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('privacy');
  return { title: t('title'), alternates: { canonical: '/privacidad' } };
}

// Los nombres de proveedor no se traducen; el resto son claves.
const RECIPIENTS = [
  ['runner_data', 'to_seller'],
  ['medical', 'to_seller'],
  ['card', 'Stripe'],
  ['login', 'Amazon Cognito'],
  ['photos', 'Amazon S3'],
  ['messages', 'resend'],
  ['errors', 'Sentry'],
] as const;

export default async function PrivacidadPage() {
  const t = await getTranslations('privacy');
  return (
    <LegalPage
      title={t('title')}
      sections={[
        { id: 'responsable', title: t('owner_title'), body: <p>{t('owner')}</p> },
        { id: 'datos', title: t('data_title'), body: <p>{t('data')}</p> },
        { id: 'para-que', title: t('purpose_title'), body: <p>{t('purpose')}</p> },
        {
          id: 'destinatarios',
          title: t('recipients_title'),
          body: (
            <ul className="space-y-2">
              {RECIPIENTS.map(([data, recipient]) => (
                <li
                  key={data}
                  className="flex flex-wrap justify-between gap-x-4 border-b-2 border-dashed border-border pb-2"
                >
                  <span>{t(data)}</span>
                  <span className="font-bold text-text-primary">
                    {recipient.startsWith('to_') || recipient === 'resend'
                      ? t(recipient)
                      : recipient}
                  </span>
                </li>
              ))}
            </ul>
          ),
        },
        { id: 'plazo', title: t('retention_title'), body: <p>{t('retention')}</p> },
        { id: 'derechos', title: t('rights_title'), body: <p>{t('rights')}</p> },
      ]}
    />
  );
}
