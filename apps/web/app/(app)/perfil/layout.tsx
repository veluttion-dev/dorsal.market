import { ProfileShell } from '@/features/users/components/profile-shell.client';
import type { ReactNode } from 'react';

export default function PerfilLayout({ children }: { children: ReactNode }) {
  return (
    <main className="container mx-auto max-w-5xl px-4 py-10">
      <ProfileShell>{children}</ProfileShell>
    </main>
  );
}
