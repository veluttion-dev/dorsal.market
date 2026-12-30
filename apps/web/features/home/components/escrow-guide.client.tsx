'use client';
import { cn } from '@/lib/utils';
import { Check, ChevronRight, Lock, Repeat } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useEffect, useRef, useState } from 'react';

/** Cada paso arranca en la situación anterior, se mueve y se queda un momento. */
const LEAD_MS = 400;
const HOLD_MS = 2200;
const STEPS = [0, 1, 2, 3, 4] as const;
/** Centro de cada estación: comprador, custodia, vendedor. */
const COLUMN = ['16.66%', '50%', '83.33%'] as const;

/**
 * El recorrido del dinero y del dorsal. Arranca solo al verse y encadena los pasos;
 * al tocar uno se queda repitiéndolo hasta que se pulsa «Reanudar animación».
 */
export function EscrowGuide() {
  const t = useTranslations('escrow');
  const [step, setStep] = useState(0);
  const [arrived, setArrived] = useState(false);
  const [looping, setLooping] = useState(false);
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(false);
  const reducedMotion = useRef(false);
  const ref = useRef<HTMLElement>(null);
  const playing = visible && !paused;

  useEffect(() => {
    reducedMotion.current =
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    if (reducedMotion.current) setPaused(true);
    const section = ref.current;
    if (!section || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => setVisible(entries.some((entry) => entry.intersectionRatio >= 0.4)),
      { threshold: [0, 0.4] },
    );
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!playing) return;
    const timer = setTimeout(
      () => {
        setArrived(!arrived);
        if (arrived && !looping) setStep((current) => (current + 1) % STEPS.length);
      },
      arrived ? HOLD_MS : LEAD_MS,
    );
    return () => clearTimeout(timer);
  }, [playing, arrived, looping]);

  function goTo(next: number, loop: boolean) {
    setStep(next);
    setArrived(false);
    setLooping(loop);
    setPaused(reducedMotion.current);
  }

  // En pausa se ve el paso ya cumplido. -1 es la situación antes de pagar.
  const after = arrived || paused;
  const shown = after ? step : step - 1;
  // Solo se anima hacia delante: al volver a empezar, todo salta a su sitio.
  const moveTo = after && 'transition-all duration-1000 ease-in-out motion-reduce:transition-none';

  return (
    <section
      ref={ref}
      id="como-funciona"
      aria-labelledby="escrow-title"
      className="scroll-mt-20 bg-led-bg py-8 text-paper"
    >
      <div className="container mx-auto space-y-5 px-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 id="escrow-title" className="display text-4xl sm:text-6xl">
            {t('title')}
          </h2>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setPaused((value) => !value)}
              className="min-h-11 rounded-md border-2 border-paper px-5 font-bold"
            >
              {/* En pausa dentro de un paso, este botón repite ese paso; no sigue al siguiente. */}
              {paused ? t(looping ? 'replay' : 'resume') : t('pause')}
            </button>
            {looping ? (
              <button
                type="button"
                onClick={() => goTo((step + 1) % STEPS.length, false)}
                className="min-h-11 rounded-md bg-coral-button px-5 font-bold text-on-coral"
              >
                {t('resume')}
              </button>
            ) : null}
          </div>
        </div>

        <div className="relative grid h-56 grid-cols-3 gap-2 sm:h-64" aria-hidden="true">
          {[t('you'), t('vault'), t('seller')].map((name, index) => (
            <div
              key={name}
              className="flex flex-col items-center rounded-lg border-2 border-dashed border-paper/20 p-2"
            >
              <span className="font-mono text-xs font-bold sm:text-sm">{name}</span>
              {index === 1 ? (
                <Lock
                  className={cn(
                    'mt-auto size-10 text-led sm:size-14',
                    moveTo,
                    shown >= 1 && shown < 4 ? 'scale-100 opacity-100' : 'scale-150 opacity-0',
                  )}
                />
              ) : null}
            </div>
          ))}
          <span
            className={cn(
              'display absolute top-9 w-20 -translate-x-1/2 rounded-md bg-coral py-1 text-center text-3xl text-ink sm:w-24',
              moveTo,
              shown === 4 && 'rotate-6',
            )}
            style={{ left: COLUMN[shown < 0 ? 0 : shown === 4 ? 2 : 1] }}
          >
            35&nbsp;€
          </span>
          <span
            className={cn(
              'absolute top-24 w-20 -translate-x-1/2 rounded-md bg-paper py-1.5 text-center text-ink sm:w-24',
              moveTo,
            )}
            style={{ left: COLUMN[shown >= 2 ? 0 : 2] }}
          >
            <span className="display block text-3xl">1204</span>
            <span className="font-mono text-[11px] font-bold">
              {shown >= 2 ? t('you') : t('seller')}
            </span>
            <Check
              className={cn(
                'absolute -right-3 -top-3 size-7 rounded-full bg-ink p-1 text-led',
                moveTo,
                shown >= 3 ? 'scale-100 opacity-100' : 'scale-150 opacity-0',
              )}
            />
          </span>
        </div>

        {/* En móvil solo se lee el parcial en curso; los cinco siguen siendo pulsables. */}
        <ol className="grid grid-cols-5 gap-1.5 sm:gap-3">
          {STEPS.map((index) => (
            <li key={index} className="min-w-0">
              <button
                type="button"
                aria-current={index === step ? 'step' : undefined}
                aria-controls="escrow-detail"
                onClick={() => goTo(index, true)}
                className={cn(
                  'group flex h-full min-h-11 w-full cursor-pointer flex-col gap-1 rounded-md text-left transition hover:bg-paper/10 sm:-mx-1.5 sm:w-[calc(100%+0.75rem)] sm:px-1.5 sm:pb-1.5',
                  index === step
                    ? 'opacity-100'
                    : 'opacity-60 hover:opacity-100 focus-visible:opacity-100',
                )}
              >
                <span
                  className={cn('h-1.5 w-full', index <= step ? 'bg-coral' : 'bg-paper/20')}
                  aria-hidden="true"
                />
                <span className="whitespace-nowrap font-mono text-xs font-bold text-led sm:font-led sm:text-2xl sm:font-black">
                  {t('step', { n: index + 1 })}
                </span>
                <span className="hidden font-bold sm:block">{t(`s${index}_title`)}</span>
                <span className="hidden text-sm text-paper/75 sm:block">{t(`s${index}_body`)}</span>
                {/* Siempre a la vista, también en móvil: deja claro que cada parcial se abre. */}
                <span className="mt-auto flex items-center gap-1 pt-1 text-[10px] font-bold leading-tight text-led underline-offset-2 group-hover:underline sm:pt-2 sm:text-xs">
                  {looping && index === step ? (
                    <>
                      <Repeat aria-hidden="true" className="hidden size-4 shrink-0 sm:block" />
                      {t('looping')}
                    </>
                  ) : (
                    <>
                      {t('more_details')}
                      <ChevronRight
                        aria-hidden="true"
                        className="hidden size-4 shrink-0 sm:block"
                      />
                    </>
                  )}
                </span>
              </button>
            </li>
          ))}
        </ol>
        {/* Solo se anuncia cuando la persona ha elegido el paso, no en el pase automático. */}
        <p
          id="escrow-detail"
          aria-live={looping ? 'polite' : 'off'}
          className="min-h-32 border-t-2 border-dashed border-paper/20 pt-4 sm:min-h-20"
        >
          <span className="block font-bold sm:hidden">{t(`s${step}_title`)}</span>
          <span className="block text-base sm:text-lg">{t(`s${step}_detail`)}</span>
        </p>
        <p className="font-mono text-xs text-paper/60">
          {t('hint')} {t('example')}.
        </p>
      </div>
    </section>
  );
}
