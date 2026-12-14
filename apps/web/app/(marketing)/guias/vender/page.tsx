import { Guide } from '@/components/layout/guide';
import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('meta');
  return {
    alternates: { canonical: '/guias/vender' },
    title: t('guide_sell_title'),
    description: t('guide_sell_description'),
  };
}

export default async function ComoVenderPage() {
  const t = await getTranslations('guide_sell');
  return (
    <Guide
      eyebrow={t('eyebrow')}
      title={t('title')}
      intro={t('intro')}
      cta={{ href: '/vender', label: t('cta_label') }}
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
