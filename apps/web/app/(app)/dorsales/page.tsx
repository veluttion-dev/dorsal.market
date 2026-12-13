import { DorsalSearch } from '@/components/dorsal/dorsal-search.client';
import { DorsalsListClient } from '@/features/dorsals/components/dorsals-list.client';
import { parseFiltersFromSearchParams } from '@/features/dorsals/lib/filters-url';
import { type RawSearchParams, toSearchParams } from '@/features/dorsals/lib/search-params';
import { searchDorsals } from '@/features/dorsals/server/search';
import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';

export const metadata: Metadata = {
  title: 'Dorsales en venta',
  description:
    'Dorsales de carreras populares en venta, con pago en custodia. Filtra por carrera, distancia, ciudad y precio.',
  alternates: { canonical: '/dorsales' },
};

export default async function DorsalesPage({
  searchParams,
}: {
  searchParams: Promise<RawSearchParams>;
}) {
  const t = await getTranslations('dorsals');
  const filters = parseFiltersFromSearchParams(toSearchParams(await searchParams));
  // Si el back falla, el cliente reintenta y enseña el error.
  const initial = await searchDorsals(filters).catch(() => undefined);

  return (
    <main className="container mx-auto space-y-6 px-4 py-8">
      <h1 className="display text-5xl sm:text-6xl">{t('heading')}</h1>
      <DorsalSearch />
      <DorsalsListClient initialData={initial} />
    </main>
  );
}
