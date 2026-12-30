'use client';

import * as Sentry from '@sentry/nextjs';
import { useTranslations } from 'next-intl';
import { useEffect } from 'react';

export default function GlobalError({ error, reset }: { error: Error; reset: () => void }) {
  const t = useTranslations('error');
  useEffect(() => {
    Sentry.captureException(error);
  }, [error]);
  return (
    <div className="flex min-h-screen items-center justify-center p-8">
      <div className="max-w-md text-center space-y-4">
        <h1 className="display text-4xl">{t('title')}</h1>
        <p className="text-text-secondary">{error.message}</p>
        <button
          type="button"
          onClick={reset}
          className="rounded-md bg-coral-button px-4 py-2 font-bold text-on-coral"
        >
          {t('retry')}
        </button>
      </div>
    </div>
  );
}
