import { Wordmark } from '@/components/layout/brand-mark';
import { useTranslations } from 'next-intl';
import Link from 'next/link';
import type { ReactNode } from 'react';

export default function AuthLayout({ children }: { children: ReactNode }) {
  const t = useTranslations('nav');
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 p-6">
      <Link href="/" aria-label={t('go_home')}>
        <Wordmark className="text-4xl" />
      </Link>
      {children}
    </main>
  );
}
