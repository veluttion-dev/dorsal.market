import { Guide } from '@/components/layout/guide';
import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';

export const metadata: Metadata = {
  alternates: { canonical: '/guias/comprar' },
  title: 'Cómo comprar un dorsal',
  description:
    'Guía paso a paso para comprar un dorsal en dorsal.market con pago en custodia y cambio de titularidad verificado.',
};

export default async function ComoComprarPage() {
  const t = await getTranslations('guide_buy');
  return (
    <Guide
      eyebrow={t('eyebrow')}
      title={t('title')}
      intro={t('intro')}
      cta={{ href: '/dorsales', label: t('cta_label') }}
      steps={[
        { title: t('step0_title'), body: t('step0_body') },
        { title: t('step1_title'), body: t('step1_body') },
        { title: t('step2_title'), body: t('step2_body') },
        { title: t('step3_title'), body: t('step3_body') },
        { title: t('step4_title'), body: t('step4_body') },
        { title: t('step5_title'), body: t('step5_body') },
        { title: t('step6_title'), body: t('step6_body') },
        { title: t('step7_title'), body: t('step7_body') },
      ]}
    />
  );
}
