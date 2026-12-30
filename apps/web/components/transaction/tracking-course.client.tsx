'use client';
import { cn } from '@/lib/utils';
import type { TransactionStatus } from '@dorsal/schemas';
import { Check, Trophy, X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import type { ReactNode } from 'react';

const STEPS = [0, 1, 2, 3, 4] as const;

/** Parciales cumplidos y parcial en curso (`null`: el recorrido se ha detenido). */
const PROGRESS: Record<TransactionStatus, { done: number; current: number | null }> = {
  PENDING_PAYMENT: { done: 0, current: 0 },
  PAYMENT_RECEIVED: { done: 2, current: 2 },
  TRANSFER_IN_PROGRESS: { done: 2, current: 2 },
  TRANSFER_SUBMITTED: { done: 3, current: 3 },
  IN_DISPUTE: { done: 3, current: 3 },
  RELEASED_TO_SELLER: { done: 4, current: 4 },
  REFUNDED_TO_BUYER: { done: 2, current: null },
  CANCELLED: { done: 0, current: null },
};

function Marker({ state }: { state: 'done' | 'current' | 'todo' | 'stopped' }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'relative z-10 flex size-8 shrink-0 items-center justify-center rounded-full bg-bg-primary',
        state === 'todo' && 'border-[3px] border-border-strong',
        state === 'current' && 'border-[9px] border-coral',
        state === 'done' && 'bg-coral-button text-on-coral',
        state === 'stopped' && 'bg-text-primary text-bg-primary',
      )}
    >
      {state === 'done' ? <Check className="size-4" /> : null}
      {state === 'stopped' ? <X className="size-4" /> : null}
    </span>
  );
}

/** El recorrido de la compra: los cinco parciales de siempre; `children` es lo que toca ahora. */
export function TrackingCourse({
  status,
  children,
}: {
  status: TransactionStatus;
  children: ReactNode;
}) {
  const t = useTranslations('course');
  const escrow = useTranslations('escrow');
  const { done, current } = PROGRESS[status];
  const won = status === 'RELEASED_TO_SELLER';

  return (
    <ol>
      {current === null ? (
        <li className="flex gap-4 pb-6">
          <Marker state="stopped" />
          <div className="min-w-0 flex-1 space-y-4 rounded-lg border-2 border-text-primary p-4">
            <p className="display text-3xl">{t(`stopped.${status}`)}</p>
            {children}
          </div>
        </li>
      ) : null}
      {STEPS.map((index) => {
        const state = index === current ? 'current' : index < done ? 'done' : 'todo';
        return (
          <li
            key={index}
            aria-current={state === 'current' ? 'step' : undefined}
            className={cn(
              'relative flex gap-4 pb-6 last:pb-0',
              index < STEPS.length - 1 &&
                'after:absolute after:bottom-0 after:left-[14px] after:top-8 after:w-1',
              index < done ? 'after:bg-coral' : 'after:bg-border',
              state === 'todo' && 'opacity-55',
            )}
          >
            <Marker state={state} />
            <div
              className={cn(
                'min-w-0 flex-1',
                state === 'current' && 'space-y-4 rounded-lg border-2 border-coral bg-bg-card p-4',
              )}
            >
              <div>
                <p className="font-led text-sm font-black text-accent">
                  {escrow('step', { n: index + 1 })}
                </p>
                <p className="text-lg font-bold">
                  {index === 0 && status === 'PENDING_PAYMENT'
                    ? t('s0_title_pending')
                    : t(`s${index}_title`)}
                </p>
                {state === 'current' ? (
                  <p className="mt-1 inline-block rounded-sm bg-coral-button px-2 font-mono text-xs font-bold text-on-coral">
                    {won ? t('finished') : t('here')}
                  </p>
                ) : (
                  <p className="text-sm text-text-secondary">{t(`s${index}_body`)}</p>
                )}
              </div>
              {state === 'current' ? (
                <>
                  {won ? (
                    <Trophy aria-hidden="true" className="item-pop size-16 text-accent" />
                  ) : null}
                  {children}
                </>
              ) : null}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
