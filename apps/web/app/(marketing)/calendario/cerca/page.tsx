import { getPlacesWithDorsals } from '@/features/nearby/get-places';
import { NearbyRaces } from '@/features/nearby/nearby-races.client';
import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import Link from 'next/link';

// Se calcula al pedirla: en el build no hay catálogo al que preguntar.
export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('nearby');
  return { title: t('title'), description: t('subtitle') };
}

export default async function Page() {
  const t = await getTranslations('nearby');
  const { places, unplaced } = await getPlacesWithDorsals();

  return (
    <main className="container mx-auto space-y-6 px-4 py-8">
      <div>
        <Link
          href="/calendario"
          className="inline-flex min-h-11 items-center text-sm font-bold underline underline-offset-4"
        >
          {t('back')}
        </Link>
        <h1 className="display mt-3 text-5xl sm:text-6xl">{t('title')}</h1>
        <p className="mt-2 text-text-secondary">{t('subtitle')}</p>
      </div>
      <NearbyRaces places={places} unplaced={unplaced} />
    </main>
  );
}
