import { MyListings } from '@/features/dorsals/components/my-listings.client';
import { getTranslations } from 'next-intl/server';

export default async function MyListingsPage() {
  const t = await getTranslations('listings');

  return (
    <div>
      <header className="mb-6">
        <h2 className="display text-3xl">{t('title')}</h2>
        <p className="mt-2 text-sm text-text-secondary">{t('subtitle')}</p>
      </header>
      <MyListings />
    </div>
  );
}
