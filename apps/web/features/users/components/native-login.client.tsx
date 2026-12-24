'use client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { PasswordInput } from '@/components/ui/password-input';
import { postAccount } from '@/features/users/lib/account-api';
import { signIn } from 'next-auth/react';
import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';

export function NativeLogin({ callbackUrl }: { callbackUrl: string }) {
  const t = useTranslations('auth');
  const router = useRouter();
  const params = useSearchParams();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const notice = params.get('confirmed')
    ? t('confirmed_notice')
    : params.get('reset')
      ? t('reset_notice')
      : null;

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);
    const result = await signIn('credentials', { email, password, redirect: false });

    if (!result?.error) {
      router.push(callbackUrl);
      router.refresh();
      return;
    }
    if (result.code === 'not_confirmed') {
      // Cuenta creada pero sin confirmar: se manda un código nuevo y se pasa al paso del código.
      await postAccount('resend', { email }).catch(() => undefined);
      router.push(
        `/registro?step=code&email=${encodeURIComponent(email)}&callbackUrl=${encodeURIComponent(callbackUrl)}`,
      );
      return;
    }
    setError(
      t(result.code === 'too_many_requests' ? 'error_too_many' : 'error_invalid_credentials'),
    );
    setSubmitting(false);
  }

  return (
    <form className="mt-6 space-y-4" onSubmit={submit}>
      {notice && (
        <output className="rounded-md bg-olive-subtle p-3 text-sm text-olive">{notice}</output>
      )}
      <div className="space-y-1.5">
        <Label htmlFor="email">{t('label_email')}</Label>
        <Input
          id="email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="password">{t('label_password')}</Label>
        <PasswordInput
          id="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <Link href="/recuperar" className="inline-block text-xs text-accent hover:underline">
          {t('forgot_link')}
        </Link>
      </div>
      {error && (
        <p role="alert" className="text-sm text-red-500 dark:text-red-400">
          {error}
        </p>
      )}
      <Button type="submit" className="w-full" disabled={submitting}>
        {t('login_submit')}
      </Button>
    </form>
  );
}
