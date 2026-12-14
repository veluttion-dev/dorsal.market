import { Wordmark } from '@/components/layout/brand-mark';
import Link from 'next/link';
import type { ReactNode } from 'react';

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 p-6">
      <Link href="/" aria-label="dorsal.market, ir a la portada">
        <Wordmark />
      </Link>
      {children}
    </main>
  );
}
