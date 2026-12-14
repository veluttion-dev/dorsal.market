import { getDorsalDetail } from '@/features/dorsals/server/get-detail';
import { CheckoutForm } from '@/features/transactions/components/checkout-form.client';
import { ReservedCheckout } from '@/features/transactions/components/reserved-checkout.client';
import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('meta');
  return { title: t('checkout_title') };
}

export default async function CheckoutPage({
  params,
}: {
  params: Promise<{ dorsalId: string }>;
}) {
  const t = await getTranslations('checkout');
  const { dorsalId } = await params;
  const dorsal = await getDorsalDetail(dorsalId);

  return (
    <main className="container mx-auto max-w-2xl px-4 py-10">
      <header className="mb-6">
        <p className="text-sm font-medium uppercase text-accent">{t('eyebrow')}</p>
        <h1 className="display mt-1 text-4xl sm:text-5xl">{t('heading')}</h1>
      </header>
      {dorsal ? <CheckoutForm dorsal={dorsal} /> : <ReservedCheckout dorsalId={dorsalId} />}
    </main>
  );
}
