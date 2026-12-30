import { PublicProfile } from '@/features/users/components/public-profile.client';
import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { z } from 'zod';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('page_title');
  return { title: t('public_profile'), robots: { index: false } };
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!z.string().uuid().safeParse(id).success) notFound();

  return (
    <main className="container mx-auto max-w-3xl px-4 py-8">
      <PublicProfile userId={id} />
    </main>
  );
}
