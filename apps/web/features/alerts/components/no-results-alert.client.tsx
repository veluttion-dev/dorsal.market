'use client';
import { useTranslations } from 'next-intl';
import { FollowRaceButton } from './follow-race-button.client';

/** Cuando se busca una carrera y no hay dorsales: ofrece avisar en cuanto alguien ponga uno. */
export function NoResultsAlert({ raceName }: { raceName: string }) {
  const t = useTranslations('alerts');
  return (
    <div className="space-y-3 border-t-2 border-border pt-4">
      <p className="font-bold">{t('no_results_title', { race: raceName })}</p>
      <p className="text-sm text-text-secondary">{t('no_results_body')}</p>
      <FollowRaceButton raceName={raceName} />
    </div>
  );
}
