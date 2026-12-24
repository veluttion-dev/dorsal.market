'use client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { PasswordInput } from '@/components/ui/password-input';
import { AccountError, accountErrorKey, postAccount } from '@/features/users/lib/account-api';
import { isStrongPassword } from '@/features/users/lib/password-policy';
import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

export function ForgotPasswordForm() {
  const t = useTranslations('auth');
  const router = useRouter();
  const [step, setStep] = useState<'email' | 'reset'>('email');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  function fail(err: unknown) {
    setNotice(null);
    setError(t(accountErrorKey(err instanceof AccountError ? err.code : 'unknown')));
  }

  async function sendCode(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await postAccount('forgot', { email });
      setNotice(t('reset_code_sent'));
      setStep('reset');
    } catch (err) {
      fail(err);
    } finally {
      setSubmitting(false);
    }
  }

  async function reset(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    if (!isStrongPassword(password)) return setError(t('password_hint'));
    if (password !== confirmPassword) return setError(t('passwords_mismatch'));
    setSubmitting(true);
    try {
      await postAccount('reset', { email, code, password });
      router.push('/login?reset=1');
    } catch (err) {
      fail(err);
      setSubmitting(false);
    }
  }

  return (
    <div className="w-full max-w-md rounded-lg border border-border bg-bg-card p-8">
      <h1 className="display text-4xl">{t('reset_title')}</h1>
      <p className="mt-2 text-sm text-text-secondary">{t('reset_subtitle')}</p>

      {step === 'email' ? (
        <form className="mt-6 space-y-4" onSubmit={sendCode}>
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
            {t('reset_send_code')}
          </Button>
        </form>
      ) : (
        <form className="mt-6 space-y-4" onSubmit={reset}>
          {notice && <output className="text-sm text-olive">{notice}</output>}
          <div className="space-y-1.5">
            <Label htmlFor="code">{t('label_code')}</Label>
            <Input
              id="code"
              inputMode="numeric"
              autoComplete="one-time-code"
              required
              value={code}
              onChange={(e) => setCode(e.target.value)}
            />
          </div>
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
      )}

      <p className="mt-6 text-center text-sm text-text-secondary">
        <Link href="/login" className="font-medium text-accent hover:underline">
          {t('back_to_login')}
        </Link>
      </p>
    </div>
  );
}
