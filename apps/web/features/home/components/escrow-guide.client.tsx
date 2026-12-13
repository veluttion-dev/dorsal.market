'use client';
import { cn } from '@/lib/utils';
import { Check, Lock } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useEffect, useRef, useState } from 'react';

const STEP_MS = 2600;
const STEPS = [0, 1, 2, 3, 4] as const;
/** Centro de cada estación: comprador, custodia, vendedor. */
const COLUMN = ['16.66%', '50%', '83.33%'] as const;

/** El recorrido del dinero y del dorsal. Arranca solo al verse; se puede pausar y saltar. */
export function EscrowGuide() {
  const t = useTranslations('escrow');
  const [step, setStep] = useState(0);
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(false);
  const ref = useRef<HTMLElement>(null);
  const playing = visible && !paused;

  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) setPaused(true);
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
    const timer = setInterval(() => setStep((current) => (current + 1) % STEPS.length), STEP_MS);
    return () => clearInterval(timer);
  }, [playing]);

  const moveTo = 'transition-all duration-1000 ease-in-out motion-reduce:transition-none';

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
          <button
            type="button"
            aria-pressed={paused}
            onClick={() => setPaused((value) => !value)}
            className="min-h-11 rounded-md border-2 border-paper px-5 font-bold"
          >
            {paused ? t('play') : t('pause')}
          </button>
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
                    'mt-auto size-10 text-led transition-opacity duration-500 sm:size-14',
                    step >= 1 && step < 4 ? 'opacity-100' : 'opacity-0',
                  )}
                />
              ) : null}
            </div>
          ))}
          <span
            className={cn(
              'display absolute top-9 w-20 -translate-x-1/2 rounded-md bg-coral py-1 text-center text-3xl text-ink sm:w-24',
              moveTo,
              step === 4 && 'rotate-6',
            )}
            style={{ left: COLUMN[step === 4 ? 2 : 1] }}
          >
            35&nbsp;€
          </span>
          <span
            className={cn(
              'absolute top-24 w-20 -translate-x-1/2 rounded-md bg-paper py-1.5 text-center text-ink sm:w-24',
              moveTo,
            )}
            style={{ left: COLUMN[step >= 2 ? 0 : 2] }}
          >
            <span className="display block text-3xl">1204</span>
            <span className="font-mono text-[11px] font-bold">
              {step >= 2 ? t('you') : t('seller')}
            </span>
            <Check
              className={cn(
                'absolute -right-3 -top-3 size-7 rounded-full bg-ink p-1 text-led transition-opacity',
                step >= 3 ? 'opacity-100' : 'opacity-0',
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
                onClick={() => {
                  setPaused(true);
                  setStep(index);
                }}
                className={cn(
                  'flex h-full min-h-11 w-full flex-col gap-1 text-left transition-opacity',
                  index === step ? 'opacity-100' : 'opacity-60 hover:opacity-100',
                )}
              >
                <span
                  className={cn('h-1.5 w-full', index <= step ? 'bg-coral' : 'bg-paper/20')}
                  aria-hidden="true"
                />
                <span className="whitespace-nowrap font-led text-xs font-black text-led sm:text-2xl">
                  {t(`s${index}_km`)}
                </span>
                <span className="hidden font-bold sm:block">{t(`s${index}_title`)}</span>
                <span className="hidden text-sm text-paper/75 sm:block">{t(`s${index}_body`)}</span>
              </button>
            </li>
          ))}
        </ol>
        <p className="min-h-16 sm:hidden">
          <span className="block font-bold">{t(`s${step}_title`)}</span>
          <span className="text-sm text-paper/75">{t(`s${step}_body`)}</span>
        </p>
        <p className="font-mono text-xs text-paper/60">
          {t('hint')} {t('example')}.
        </p>
      </div>
    </section>
  );
}
