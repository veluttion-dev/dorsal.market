'use client';

import { useTranslations } from 'next-intl';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { FeedbackDialog } from './feedback-dialog.client';
import { OPEN_FEEDBACK_EVENT } from './open-feedback';

/** Pestaña lateral en escritorio. En móvil taparía contenido: se abre desde la cabecera o el menú. */
export function FeedbackTab() {
  const t = useTranslations('feedback');
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const tabRef = useRef<HTMLButtonElement>(null);
  const hasOpenedRef = useRef(false);
  const openerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (open) {
      hasOpenedRef.current = true;
      return;
    }

    if (hasOpenedRef.current) {
      // Abierto desde fuera, el foco vuelve a quien lo abrió; el menú móvil ya no está en la página.
      const opener = openerRef.current;
      (opener?.isConnected ? opener : tabRef.current)?.focus();
    }
  }, [open]);

  useEffect(() => {
    const show = () => {
      openerRef.current = document.activeElement as HTMLElement | null;
      setOpen(true);
    };
    window.addEventListener(OPEN_FEEDBACK_EVENT, show);
    return () => window.removeEventListener(OPEN_FEEDBACK_EVENT, show);
  }, []);

  // El panel de administración no lleva sugerencias.
  if (pathname?.startsWith('/admin')) return null;

  return (
    <>
      {!open && (
        <button
          ref={tabRef}
          type="button"
          aria-label={t('tab_aria')}
          className="hidden md:block fixed right-[-66px] top-1/2 z-40 h-11 w-44 whitespace-nowrap -translate-y-1/2 -rotate-90 rounded-t-md bg-coral-button text-sm font-bold text-on-coral shadow-elevated transition-colors hover:bg-coral-button-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral focus-visible:ring-offset-2 focus-visible:ring-offset-bg-primary"
          onClick={() => {
            openerRef.current = null;
            setOpen(true);
          }}
        >
          {t('tab_button')}
        </button>
      )}
      <FeedbackDialog open={open} onOpenChange={setOpen} />
    </>
  );
}
