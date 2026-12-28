'use client';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { PasswordInput } from '@/components/ui/password-input';
import { AccountError, accountErrorKey, postAccount } from '@/features/users/lib/account-api';
import { isStrongPassword } from '@/features/users/lib/password-policy';
import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

/** Destino del enlace del correo: elegir la contraseña nueva. */
export function ResetPasswordForm({ token }: { token: string }) {
  const t = useTranslations('auth');
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function reset(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    if (!isStrongPassword(password)) return setError(t('password_hint'));
    if (password !== confirmPassword) return setError(t('passwords_mismatch'));
    setSubmitting(true);
    try {
      await postAccount('reset', { token, password });
      router.push('/login?reset=1');
    } catch (err) {
      setError(t(accountErrorKey(err instanceof AccountError ? err.code : 'unknown')));
      setSubmitting(false);
    }
  }

  return (
    <div className="w-full max-w-md rounded-lg border border-border bg-bg-card p-8">
      <h1 className="display text-4xl">{t('reset_title')}</h1>
      <form className="mt-6 space-y-4" onSubmit={reset}>
        <div className="space-y-1.5">
          <Label htmlFor="password">{t('reset_new_password')}</Label>
          <PasswordInput
            id="password"
            autoComplete="new-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <p className="text-xs text-text-muted">{t('password_hint')}</p>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="confirm_password">{t('label_confirm_password')}</Label>
          <PasswordInput
            id="confirm_password"
            autoComplete="new-password"
            required
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
          />
        </div>
        {error && (
          <p role="alert" className="text-sm text-red-500 dark:text-red-400">
            {error}
          </p>
        )}
        <Button type="submit" className="w-full" disabled={submitting}>
          {t('reset_submit')}
        </Button>
      </form>
      <p className="mt-6 text-center text-sm text-text-secondary">
        <Link href="/recuperar" className="font-medium text-accent hover:underline">
          {t('reset_new_link')}
        </Link>
      </p>
    </div>
  );
}
