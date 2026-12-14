'use client';
import { LOCALES, LOCALE_COOKIE, LOCALE_NAMES, toLocale } from '@/i18n/locales';
import { cn } from '@/lib/utils';
import { Globe } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';

const ONE_YEAR = 60 * 60 * 24 * 365;

export function LanguageSelect({ className }: { className?: string }) {
  const t = useTranslations('nav');
  const locale = toLocale(useLocale());
  const router = useRouter();

  return (
    <label className={cn('inline-flex items-center gap-1.5 text-sm', className)}>
      <Globe aria-hidden="true" className="size-4 text-text-secondary" />
      <span className="sr-only">{t('language')}</span>
      <select
        value={locale}
        onChange={(event) => {
          document.cookie = `${LOCALE_COOKIE}=${event.target.value}; path=/; max-age=${ONE_YEAR}; samesite=lax`;
          router.refresh();
        }}
        className="rounded-md border border-border bg-bg-primary px-1.5 py-1 text-sm"
      >
        {LOCALES.map((option) => (
          <option key={option} value={option} lang={option}>
            {LOCALE_NAMES[option]}
          </option>
        ))}
      </select>
    </label>
  );
}
