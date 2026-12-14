import { formatEventDate } from '@/features/transactions/lib/labels';
import type { TimelineEvent } from '@dorsal/schemas';
import { CheckCircle2, Circle } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';

const BACKEND_STEPS = [
  'payment_held',
  'data_released',
  'transfer_in_progress',
  'proof_submitted',
  'in_dispute',
  'completed',
  'refunded',
  'cancelled',
];

// Las claves del back que el front aún no conoce se muestran con su texto.
export function eventLabel(event: TimelineEvent, t: (key: string) => string): string {
  if ('type' in event) return t(`event_label.${event.type}`);
  const known = BACKEND_STEPS.includes(event.key);
  return known ? t(`timeline_step.${event.key}`) : event.label;
}

export function TrackingStep({ event }: { event: TimelineEvent }) {
  const t = useTranslations();
  const locale = useLocale();
  const label = eventLabel(event, t);
  const date = 'at' in event ? event.at : event.completed_at;
  const completed = Boolean(date);

  return (
    <li className="flex gap-3">
      {completed ? (
        <>
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-olive" aria-hidden="true" />
          <span className="sr-only">{t('common.step_done')}</span>
        </>
      ) : (
        <>
          <Circle className="mt-0.5 h-5 w-5 shrink-0 text-text-secondary" aria-hidden="true" />
          <span className="sr-only">{t('common.step_pending')}</span>
        </>
      )}
      <div>
        <p className="font-medium">{label}</p>
        {date && <p className="text-sm text-text-secondary">{formatEventDate(date, locale)}</p>}
      </div>
    </li>
  );
}
