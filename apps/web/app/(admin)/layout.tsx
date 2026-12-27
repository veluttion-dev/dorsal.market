import { AdminHeader } from '@/components/layout/admin-header';
import { auth } from '@/lib/auth';
import type { ReactNode } from 'react';

/** Panel de administración: sin la navegación ni el pie de la web de compraventa. */
export default async function AdminLayout({ children }: { children: ReactNode }) {
  const session = await auth();
  return (
    <div className="flex min-h-dvh flex-col">
      <div className="h-1 bg-coral" />
      <AdminHeader userName={session?.user?.name ?? session?.user?.email ?? null} />
      <div className="flex-1">{children}</div>
    </div>
  );
}
