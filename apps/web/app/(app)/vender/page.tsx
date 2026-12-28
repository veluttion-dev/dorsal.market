import { EditDorsal } from '@/features/dorsals/components/edit-dorsal.client';
import { PublishWizard } from '@/features/dorsals/components/publish-wizard.client';
import { auth } from '@/lib/auth';
import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import Link from 'next/link';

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
      <section className="mt-10 rounded-lg border border-border bg-bg-card p-5">
        <h2 className="font-semibold">{t('configure_title')}</h2>
        <p className="mt-1 text-sm text-text-secondary">{t('configure_hint')}</p>
        <Link
          href="/vender/onboarding"
          className="mt-3 inline-flex rounded-md border border-border px-4 py-2 text-sm font-medium hover:bg-bg-elevated"
        >
          {t('configure_link')}
        </Link>
      </section>
    </main>
  );
}
