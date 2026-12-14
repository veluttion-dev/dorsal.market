'use client';
import { translateValidation } from '@/lib/validation-message';
import { useTranslations } from 'next-intl';

export function useValidationMessage() {
  const t = useTranslations('validation');
  return (message: string) => translateValidation(message, t);
}
