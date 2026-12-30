import { EditDorsal } from '@/features/dorsals/components/edit-dorsal.client';
import { PublishWizard } from '@/features/dorsals/components/publish-wizard.client';
import { PayoutsSetupCard } from '@/features/wallet/components/payouts-setup-card.client';
import { auth } from '@/lib/auth';
import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('meta');
  return { title: t('sell_title') };
}

export default async function VenderPage({
  searchParams,
}: {
  searchParams: Promise<{ editar?: string }>;
}) {
  const { editar } = await searchParams;
  const t = await getTranslations('sell');
  const session = await auth();
  return (
    <main className="container mx-auto max-w-5xl px-4 py-10">
      <header className="mb-8">
        <h1 className="display text-5xl">{t(editar ? 'edit_heading' : 'heading')}</h1>
        <p className="mt-2 text-text-secondary">{t(editar ? 'edit_subtitle' : 'subtitle')}</p>
        <p className="mt-4 max-w-2xl rounded-md border-2 border-dashed border-coral px-4 py-3 text-sm">
          {t('transfer_warning')}
        </p>
      </header>
      {editar ? (
        <EditDorsal key={editar} id={editar} ownerId={session?.user?.id ?? null} />
      ) : (
        <PublishWizard draftOwnerId={session?.user?.id ?? null} />
      )}
      <PayoutsSetupCard />
    </main>
  );
}
