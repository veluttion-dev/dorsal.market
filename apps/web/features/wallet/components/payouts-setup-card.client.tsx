'use client';
import { Button } from '@/components/ui/button';
import { useWalletSummary } from '@/features/wallet/hooks/use-wallet';
import { useTranslations } from 'next-intl';
import Link from 'next/link';

/** Solo aparece a quien todavía no puede cobrar. */
export function PayoutsSetupCard() {
  const t = useTranslations('sell');
  const summary = useWalletSummary();
  if (summary.data?.payouts_enabled !== false) return null;

  return (
    <section className="mt-10 rounded-lg border border-border bg-bg-card p-5">
      <h2 className="font-semibold">{t('configure_title')}</h2>
      <p className="mt-1 text-sm text-text-secondary">{t('configure_hint')}</p>
      <Button asChild variant="outline" className="mt-3">
        <Link href="/vender/onboarding">{t('configure_link')}</Link>
      </Button>
    </section>
  );
}
