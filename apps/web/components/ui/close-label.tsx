'use client';
import { useTranslations } from 'next-intl';

export function CloseLabel() {
  return <>{useTranslations('common')('close')}</>;
}
