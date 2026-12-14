'use client';
import { type Translate, getTransactionErrorMessage } from '@/features/transactions/lib/errors';
import { useTranslations } from 'next-intl';
import { useCallback } from 'react';

/** `getTransactionErrorMessage` en el idioma elegido. */
export function useTransactionError() {
  const t = useTranslations() as unknown as Translate;
  return useCallback((error: unknown) => getTransactionErrorMessage(error, t), [t]);
}
