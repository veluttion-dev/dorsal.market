'use client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AccountError, accountErrorKey, postAccount } from '@/features/users/lib/account-api';
import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { useState } from 'react';

export function ForgotPasswordForm() {
  const t = useTranslations('auth');
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function sendLink(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await postAccount('forgot', { email });
      setSent(true);
    } catch (err) {
      setError(t(accountErrorKey(err instanceof AccountError ? err.code : 'unknown')));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="w-full max-w-md rounded-lg border border-border bg-bg-card p-8">
      <h1 className="display text-4xl">{t('reset_title')}</h1>
      <p className="mt-2 text-sm text-text-secondary">{t('reset_subtitle')}</p>

      {sent ? (
        <output className="mt-6 block text-sm text-olive">{t('reset_link_sent')}</output>
      ) : (
        <form className="mt-6 space-y-4" onSubmit={sendLink}>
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
          {error && (
            <p role="alert" className="text-sm text-red-500 dark:text-red-400">
              {error}
            </p>
          )}
          <Button type="submit" className="w-full" disabled={submitting}>
            {t('reset_send_link')}
          </Button>
        </form>
      )}

      <p className="mt-6 text-center text-sm text-text-secondary">
        <Link href="/login" className="font-medium text-accent hover:underline">
          {t('back_to_login')}
        </Link>
      </p>
    </div>
  );
}
