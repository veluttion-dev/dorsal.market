import { Button } from '@/components/ui/button';
import { Wallet } from 'lucide-react';
import { useTranslations } from 'next-intl';
import Link from 'next/link';

/** Cómo y dónde se cobra: la cuenta de cobros (Stripe) y el wallet donde cae el dinero. */
export function PayoutsPanel() {
  const t = useTranslations('profile');

  return (
    <div className="space-y-4">
      <section className="rounded-lg border border-border bg-bg-card p-5">
        <h2 className="text-lg font-semibold">{t('payouts_title')}</h2>
        <p className="mt-2 text-sm text-text-secondary">{t('payouts_body')}</p>
        <Button asChild className="mt-4" variant="outline">
          <Link href="/vender/onboarding">{t('payouts_cta')}</Link>
        </Button>
      </section>
      <section className="rounded-lg border border-border bg-bg-card p-5">
        <h2 className="flex items-center gap-2 text-lg font-semibold">
          <Wallet aria-hidden="true" className="size-5 text-coral" />
          {t('wallet_title')}
        </h2>
        <p className="mt-2 text-sm text-text-secondary">{t('wallet_body')}</p>
        <Button asChild className="mt-4">
          <Link href="/perfil/cartera">{t('wallet_cta')}</Link>
        </Button>
      </section>
    </div>
  );
}
