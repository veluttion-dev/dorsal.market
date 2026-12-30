import { PublicProfile } from '@/features/users/components/public-profile.client';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { z } from 'zod';

export const metadata: Metadata = { robots: { index: false } };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!z.string().uuid().safeParse(id).success) notFound();

  return (
    <div className="container mx-auto max-w-3xl px-4 py-8">
      <PublicProfile userId={id} />
    </div>
  );
}
