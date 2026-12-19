'use client';
import { BrandIcon } from '@/components/dorsal/brand-icons';
import { Button } from '@/components/ui/button';
import { signIn } from 'next-auth/react';
import { useLocale, useTranslations } from 'next-intl';
import { useState } from 'react';

/** Nombres con los que Cognito conoce a cada proveedor federado (Hosted UI → `identity_provider`). */
const PROVIDERS = [{ id: 'Google', icon: 'google', label: 'login_google' }] as const;

/**
 * Entrar con una cuenta de Google. Cognito sigue siendo quien emite la sesión: se salta su
 * pantalla de elección y va directo al proveedor, así el back recibe el mismo JWT de siempre.
 */
export function SocialLogin({ callbackUrl }: { callbackUrl: string }) {
  const t = useTranslations('auth');
  const locale = useLocale();
  const [loading, setLoading] = useState<string | null>(null);

  async function login(provider: (typeof PROVIDERS)[number]['id']) {
    setLoading(provider);
    await signIn(
      'cognito',
      { callbackUrl, redirectTo: callbackUrl },
      { identity_provider: provider, lang: locale === 'en' ? 'en' : 'es' },
    );
  }

  return (
    <div className="mt-6 space-y-3">
      <div className="flex items-center gap-3 text-xs uppercase text-text-muted">
        <span className="h-px flex-1 bg-border" />
        {t('or_continue_with')}
        <span className="h-px flex-1 bg-border" />
      </div>
      {PROVIDERS.map(({ id, icon, label }) => (
        <Button
          key={id}
          type="button"
          variant="outline"
          className="min-h-11 w-full gap-3"
          disabled={loading !== null}
          onClick={() => void login(id)}
        >
          <BrandIcon name={icon} className="size-5" />
          {t(label)}
        </Button>
      ))}
    </div>
  );
}
