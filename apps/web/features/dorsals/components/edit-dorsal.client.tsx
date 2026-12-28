'use client';
import { useMyDorsal } from '@/features/dorsals/hooks/use-my-dorsal';
import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { PublishWizard } from './publish-wizard.client';

export function EditDorsal({ id, ownerId }: { id: string; ownerId: string | null }) {
  const t = useTranslations('publish_wizard');
  const listing = useMyDorsal(id);
  const editable = listing.data?.status === 'draft' || listing.data?.status === 'published';

  if (listing.data && editable) {
    return <PublishWizard draftOwnerId={ownerId} listing={listing.data} />;
  }
  return (
    <div
      role={listing.isError || listing.data ? 'alert' : 'status'}
      className="space-y-3 rounded-lg border border-border bg-bg-card p-5 text-sm"
    >
      <p>
        {listing.data ? t('edit_locked') : listing.isError ? t('edit_error') : t('edit_loading')}
      </p>
      <Link href="/perfil/anuncios" className="font-medium text-accent hover:underline">
        {t('back_to_listings')}
      </Link>
    </div>
  );
}
