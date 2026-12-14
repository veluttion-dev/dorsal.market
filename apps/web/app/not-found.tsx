import { Bib } from '@/components/dorsal/bib';
import { Button } from '@/components/ui/button';
import { getTranslations } from 'next-intl/server';
import Link from 'next/link';

export default async function NotFound() {
  const t = await getTranslations('not_found');
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-6 p-8 text-center">
      <Bib band="dorsal.market" bandAs="p" className="w-full max-w-xs">
        <h1 className="display px-3 py-6 text-9xl">{t('heading')}</h1>
        <p className="border-t-2 border-dashed border-ink px-6 pb-9 pt-3 text-sm">{t('message')}</p>
      </Bib>
      <Button asChild size="lg">
        <Link href="/dorsales">{t('back')}</Link>
      </Button>
    </div>
  );
}
