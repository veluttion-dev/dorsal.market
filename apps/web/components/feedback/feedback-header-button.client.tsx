'use client';

import { Megaphone } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { openFeedback } from './open-feedback';

/** En móvil las sugerencias van en la cabecera: se ven siempre y no tapan contenido. */
export function FeedbackHeaderButton() {
  const t = useTranslations('feedback');

  return (
    <button
      type="button"
      aria-label={t('tab_aria')}
      onClick={openFeedback}
      className="flex h-11 min-w-11 items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral md:hidden"
    >
      <span className="flex items-center gap-1.5 rounded-full bg-coral-button px-3 py-2 text-xs font-bold leading-tight text-on-coral shadow-elevated">
        <Megaphone aria-hidden="true" className="h-4 w-4 shrink-0" />
        <span className="max-[359px]:hidden">{t('header_button')}</span>
      </span>
    </button>
  );
}
