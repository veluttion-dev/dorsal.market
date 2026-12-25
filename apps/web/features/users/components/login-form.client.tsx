'use client';
import { Button } from '@/components/ui/button';
import { LogIn, UserRound } from 'lucide-react';
import { signIn } from 'next-auth/react';
import { useLocale, useTranslations } from 'next-intl';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { NativeLogin } from './native-login.client';
import { SocialLogin } from './social-login.client';

export function LoginForm({
  cognitoEnabled,
  mockEnabled,
  googleEnabled = false,
}: {
  cognitoEnabled: boolean;
  /** Solo si el User Pool tiene Google activado; si no, Cognito responde «Login option is not available». */
  googleEnabled?: boolean;
  mockEnabled: boolean;
}) {
  const t = useTranslations('auth');
  const locale = useLocale();
  const params = useSearchParams();
  const callbackUrl = params.get('callbackUrl') ?? '/perfil';
  const [loadingProvider, setLoadingProvider] = useState<string | null>(null);
  const redirectOptions = { callbackUrl, redirectTo: callbackUrl };
  // Login propio (sin salir a Cognito) cuando Cognito está configurado y los usuarios no son mock.
  const native = cognitoEnabled && !mockEnabled;

  async function loginWithCognito() {
    setLoadingProvider('cognito');
    await signIn('cognito', redirectOptions, { lang: locale === 'en' ? 'en' : 'es' });
  }

  async function loginAsDemo() {
    setLoadingProvider('credentials');
    await signIn('credentials', {
      email: 'demo@dorsal.market',
      password: 'demo1234',
      ...redirectOptions,
    });
  }

  return (
    <div className="w-full max-w-sm rounded-lg border border-border bg-bg-card p-8">
      <h1 className="display text-4xl">{t('login_title')}</h1>
      <p className="mt-2 text-sm text-text-secondary">{t('login_subtitle')}</p>

      {native ? (
        <NativeLogin callbackUrl={callbackUrl} />
      ) : (
        <div className="mt-6 space-y-3">
          {cognitoEnabled ? (
            <Button
              type="button"
              className="w-full"
              disabled={loadingProvider !== null}
              onClick={loginWithCognito}
            >
              <LogIn />
              {t('login_cognito')}
            </Button>
          ) : (
            <div className="rounded-md border border-border bg-bg-elevated p-3 text-sm text-text-secondary">
              {t('login_cognito_disabled')}
            </div>
          )}

          {mockEnabled && (
            <Button
              type="button"
              variant="outline"
              className="w-full"
              disabled={loadingProvider !== null}
              onClick={loginAsDemo}
            >
              <UserRound />
              {t('login_demo')}
            </Button>
          )}
        </div>
      )}
      {cognitoEnabled && googleEnabled ? <SocialLogin callbackUrl={callbackUrl} /> : null}
      <p className="mt-6 text-center text-sm text-text-secondary">
        {t('no_account')}{' '}
        <Link
          href={`/registro?callbackUrl=${encodeURIComponent(callbackUrl)}`}
          className="font-medium text-accent hover:underline"
        >
          {t('create_account_link')}
        </Link>
      </p>
    </div>
  );
}
