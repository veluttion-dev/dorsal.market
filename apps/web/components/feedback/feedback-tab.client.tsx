'use client';

import { MessageSquareHeart } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { FeedbackDialog } from './feedback-dialog.client';

export function FeedbackTab() {
  const t = useTranslations('feedback');
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const tabRef = useRef<HTMLButtonElement>(null);
  const fabRef = useRef<HTMLButtonElement>(null);
  const hasOpenedRef = useRef(false);

  useEffect(() => {
    if (open) {
      hasOpenedRef.current = true;
      return;
    }

    if (hasOpenedRef.current) {
      // Solo uno de los dos botones se ve según el ancho: se enfoca el visible.
      const tab = tabRef.current;
      const visible = tab && getComputedStyle(tab).display !== 'none' ? tab : fabRef.current;
      visible?.focus();
    }
  }, [open]);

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
          onClick={() => setOpen(true)}
        >
          {t('tab_button')}
        </button>
      )}
      {!open && (
        <button
          ref={fabRef}
          type="button"
          className="fixed bottom-4 right-4 z-40 flex min-h-12 items-center gap-2 rounded-full bg-coral-button px-4 text-sm font-bold text-on-coral shadow-elevated transition-colors hover:bg-coral-button-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral focus-visible:ring-offset-2 focus-visible:ring-offset-bg-primary md:hidden"
          onClick={() => setOpen(true)}
        >
          <MessageSquareHeart aria-hidden="true" className="size-5" />
          {t('tab_button')}
        </button>
      )}
      <FeedbackDialog open={open} onOpenChange={setOpen} />
    </>
  );
}
