'use client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { PasswordInput } from '@/components/ui/password-input';
import { AccountError, accountErrorKey, postAccount } from '@/features/users/lib/account-api';
import { isStrongPassword } from '@/features/users/lib/password-policy';
import { signIn } from 'next-auth/react';
import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

const RESEND_COOLDOWN_SECONDS = 30;

type Step = 'form' | 'code';

export function NativeRegister({
  callbackUrl,
  initialEmail = '',
  initialStep = 'form',
}: {
  callbackUrl: string;
  initialEmail?: string;
  initialStep?: Step;
}) {
  const t = useTranslations('auth');
  const router = useRouter();
  const [step, setStep] = useState<Step>(initialStep);
  const [email, setEmail] = useState(initialEmail);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  function fail(err: unknown) {
    setNotice(null);
    setError(t(accountErrorKey(err instanceof AccountError ? err.code : 'unknown')));
  }

  async function register(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    if (!isStrongPassword(password)) return setError(t('password_hint'));
    if (password !== confirmPassword) return setError(t('passwords_mismatch'));
    setSubmitting(true);
    try {
      await postAccount('register', { email, password });
      setStep('code');
      setCooldown(RESEND_COOLDOWN_SECONDS);
    } catch (err) {
      fail(err);
    } finally {
      setSubmitting(false);
    }
  }

  async function confirm(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await postAccount('confirm', { email, code });
    } catch (err) {
      fail(err);
      setSubmitting(false);
      return;
    }
    // Sin contraseña en memoria (llegó desde el login) toca iniciar sesión a mano.
    if (!password) {
      router.push(`/login?confirmed=1&callbackUrl=${encodeURIComponent(callbackUrl)}`);
      return;
    }
    const result = await signIn('credentials', { email, password, redirect: false });
    if (result?.error) {
      router.push(`/login?confirmed=1&callbackUrl=${encodeURIComponent(callbackUrl)}`);
      return;
    }
    router.push(callbackUrl);
    router.refresh();
  }

  async function resend() {
    setError(null);
    setNotice(null);
    try {
      await postAccount('resend', { email });
      setNotice(t('code_resent', { email }));
      setCooldown(RESEND_COOLDOWN_SECONDS);
    } catch (err) {
      fail(err);
    }
  }

  if (step === 'code') {
    return (
      <div className="w-full max-w-md rounded-lg border border-border bg-bg-card p-8">
        <h1 className="display text-4xl">{t('code_title')}</h1>
        <p className="mt-2 text-sm text-text-secondary">{t('code_subtitle', { email })}</p>
        <form className="mt-6 space-y-4" onSubmit={confirm}>
          {!initialEmail && email === '' && (
            <div className="space-y-1.5">
              <Label htmlFor="email">{t('label_email')}</Label>
              <Input
                id="email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          )}
          <div className="space-y-1.5">
            <Label htmlFor="code">{t('label_code')}</Label>
            <Input
              id="code"
              inputMode="numeric"
              autoComplete="one-time-code"
              autoFocus
              value={code}
              onChange={(e) => setCode(e.target.value)}
            />
          </div>
          {error && (
            <p role="alert" className="text-sm text-red-500 dark:text-red-400">
              {error}
            </p>
          )}
          {notice && <output className="text-sm text-olive">{notice}</output>}
          <Button type="submit" className="w-full" disabled={submitting || code.trim() === ''}>
            {t('code_submit')}
          </Button>
          <Button
            type="button"
            variant="outline"
            className="w-full"
            disabled={cooldown > 0}
            onClick={resend}
          >
            {cooldown > 0 ? t('code_resend_wait', { seconds: cooldown }) : t('code_resend')}
          </Button>
        </form>
      </div>
    );
  }

  return (
    <div className="w-full max-w-md rounded-lg border border-border bg-bg-card p-8">
      <h1 className="display text-4xl">{t('register_title')}</h1>
      <p className="mt-2 text-sm text-text-secondary">{t('register_subtitle')}</p>
      <form className="mt-6 space-y-4" onSubmit={register}>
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
          {t('register_submit')}
        </Button>
      </form>
      <p className="mt-6 text-center text-sm text-text-secondary">
        {t('have_account')}{' '}
        <Link
          href={`/login?callbackUrl=${encodeURIComponent(callbackUrl)}`}
          className="font-medium text-accent hover:underline"
        >
          {t('enter_link')}
        </Link>
      </p>
    </div>
  );
}
