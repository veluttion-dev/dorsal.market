'use client';
import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';
import { IntroRunner } from './intro-runner';

const finish = () => {
  delete document.documentElement.dataset.intro;
};

/**
 * Intro de la portada. La anima CSS y solo se ve si el script de `intro-gate` marcó
 * <html>; sin JS no existe, y nunca intercepta los clics de la página.
 */
export function Intro() {
  const t = useTranslations('home');
  const [done, setDone] = useState(false);

  useEffect(() => {
    const skip = () => {
      finish();
      setDone(true);
    };
    const events = ['pointerdown', 'keydown', 'wheel', 'touchstart'] as const;
    for (const event of events) window.addEventListener(event, skip, { passive: true, once: true });
    return () => {
      for (const event of events) window.removeEventListener(event, skip);
      // Al volver a la portada navegando no se repite.
      finish();
    };
  }, []);

  if (done) return null;

  return (
    <div
      className="intro"
      onAnimationEnd={(e) => {
        if (e.target === e.currentTarget) finish();
      }}
    >
      <div className="intro-stage">
        <IntroRunner />
        <div className="intro-bib" aria-hidden="true">
          <span className="intro-pin left-3 top-3" />
          <span className="intro-pin right-3 top-3" />
          <span className="intro-pin bottom-3 left-3" />
          <span className="intro-pin bottom-3 right-3" />
          <p className="bg-coral py-3 text-center font-mono text-sm font-bold">dorsal.market</p>
          <p className="display py-4 text-center text-8xl">42K</p>
          <p className="mx-4 border-t-2 border-dashed border-ink pb-9 pt-3 text-center font-mono text-xs font-bold uppercase">
            {t('intro_line')}
          </p>
        </div>
      </div>
      <button type="button" className="intro-skip">
        {t('intro_skip')}
      </button>
    </div>
  );
}
