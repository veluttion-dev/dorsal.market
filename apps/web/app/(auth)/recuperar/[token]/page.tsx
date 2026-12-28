import { ResetPasswordForm } from '@/features/users/components/reset-password-form.client';
import type { Metadata } from 'next';

// El enlace lleva el token: que no se indexe ni viaje como referente.
export const metadata: Metadata = { referrer: 'no-referrer', robots: { index: false } };

export default async function Page({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  return <ResetPasswordForm token={token} />;
}
