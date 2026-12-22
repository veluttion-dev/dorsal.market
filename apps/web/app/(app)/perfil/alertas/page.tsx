import { AlertsPanel } from '@/features/alerts/components/alerts-panel.client';
import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('meta');
  return { title: t('alerts_title') };
}

export default function Page() {
  return <AlertsPanel />;
}
