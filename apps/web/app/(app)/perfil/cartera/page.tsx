import { WalletPage } from '@/features/wallet/components/wallet-page.client';
import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('meta');
  return { title: t('wallet_title') };
}

export default function Page() {
  return <WalletPage />;
}
