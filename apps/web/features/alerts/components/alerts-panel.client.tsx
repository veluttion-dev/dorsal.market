'use client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { formatDate } from '@/i18n/format-date';
import { cn } from '@/lib/utils';
import {
  CreateRaceAlertInput,
  RACE_ALERT_LIMIT,
  RACE_ALERT_NAME_MAX,
  type RaceAlert,
} from '@dorsal/schemas';
import { Bell, BellOff, Plus, Trash2 } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import Link from 'next/link';
import { useState } from 'react';
import { toast } from 'sonner';
import {
  useDeleteAlert,
  useFollowRace,
  useRaceAlerts,
  useSetAlertActive,
} from '../hooks/use-race-alerts';

function AlertRow({ alert }: { alert: RaceAlert }) {
  const t = useTranslations('alerts');
  const locale = useLocale();
  const setActive = useSetAlertActive();
  const remove = useDeleteAlert();
  const busy = setActive.isPending || remove.isPending;

  return (
    <li className="flex flex-wrap items-center gap-x-4 gap-y-3 rounded-lg border-2 border-border bg-bg-card p-4">
      <div className="min-w-0 flex-1">
        <p className="flex flex-wrap items-center gap-2">
          <span className="font-bold">{alert.race_name}</span>
          <span
            className={cn(
              'rounded-full px-2.5 py-0.5 font-mono text-xs font-bold',
              alert.active
                ? 'bg-text-primary text-bg-primary'
                : 'bg-bg-elevated text-text-secondary',
            )}
          >
            {alert.active ? t('status_active') : t('status_paused')}
          </span>
        </p>
        <p className="mt-1 font-mono text-xs text-text-secondary">
          {alert.last_notified_at
            ? t('last_notified', {
                date: formatDate(new Date(alert.last_notified_at), locale, {
                  day: '2-digit',
                  month: 'short',
                  year: 'numeric',
                }),
              })
            : t('never_notified')}
        </p>
      </div>
      <div className="flex gap-2">
        <Button
          type="button"
          size="sm"
          variant="outline"
          className="min-h-11 gap-1.5"
          disabled={busy}
          aria-label={
            alert.active
              ? t('pause_aria', { race: alert.race_name })
              : t('resume_aria', { race: alert.race_name })
          }
          onClick={() =>
            setActive.mutate(
              { id: alert.id, active: !alert.active },
              { onError: () => toast.error(t('error')) },
            )
          }
        >
          {alert.active ? <BellOff aria-hidden="true" /> : <Bell aria-hidden="true" />}
          {alert.active ? t('pause') : t('resume')}
        </Button>
        <Button
          type="button"
          size="sm"
          variant="outline"
          className="min-h-11 gap-1.5"
          disabled={busy}
          aria-label={t('delete_aria', { race: alert.race_name })}
          onClick={() =>
            remove.mutate(alert.id, {
              onSuccess: () => toast.success(t('deleted_toast', { race: alert.race_name })),
              onError: () => toast.error(t('error')),
            })
          }
        >
          <Trash2 aria-hidden="true" />
          {t('delete')}
        </Button>
      </div>
    </li>
  );
}

/** Pestaña «Alertas» del perfil: las carreras que sigue el usuario, con pausar, borrar y añadir. */
export function AlertsPanel() {
  const t = useTranslations('alerts');
  const alerts = useRaceAlerts();
  const follow = useFollowRace();
  const [name, setName] = useState('');
  const [invalid, setInvalid] = useState(false);

  const items = alerts.data?.items ?? [];
  const full = items.length >= RACE_ALERT_LIMIT;

  function submit(event: React.FormEvent) {
    event.preventDefault();
    const parsed = CreateRaceAlertInput.safeParse({ race_name: name });
    if (!parsed.success) {
      setInvalid(true);
      return;
    }
    setInvalid(false);
    follow.mutate(parsed.data.race_name, {
      onSuccess: () => {
        toast.success(t('followed_toast', { race: parsed.data.race_name }));
        setName('');
      },
      onError: () => toast.error(t('error')),
    });
  }

  return (
    <div className="space-y-6">
      <header>
        <h2 className="display text-4xl">{t('title')}</h2>
        <p className="mt-2 max-w-2xl text-text-secondary">{t('intro')}</p>
      </header>

      <form
        onSubmit={submit}
        noValidate
        className="space-y-2 rounded-lg border-2 border-border bg-bg-card p-4"
      >
        <Label htmlFor="alert-race">{t('add_label')}</Label>
        <div className="flex flex-col gap-2 sm:flex-row">
          <Input
            id="alert-race"
            value={name}
            maxLength={RACE_ALERT_NAME_MAX}
            placeholder={t('add_placeholder')}
            aria-invalid={invalid}
            aria-describedby="alert-race-hint"
            disabled={full}
            onChange={(event) => {
              setName(event.target.value);
              setInvalid(false);
            }}
          />
          <Button type="submit" className="min-h-11 gap-1.5" disabled={full || follow.isPending}>
            <Plus aria-hidden="true" />
            {t('add_button')}
          </Button>
        </div>
        <p
          id="alert-race-hint"
          role={invalid ? 'alert' : undefined}
          className={cn(
            'text-sm',
            invalid ? 'text-red-500 dark:text-red-400' : 'text-text-secondary',
          )}
        >
          {invalid
            ? t('name_invalid')
            : full
              ? t('limit', { max: RACE_ALERT_LIMIT })
              : t('add_hint')}
        </p>
      </form>

      {alerts.isError ? (
        <p role="alert" className="text-sm text-red-500 dark:text-red-400">
          {t('load_error')}
        </p>
      ) : alerts.isLoading ? (
        <div aria-busy="true" className="h-24 animate-pulse rounded-lg bg-bg-elevated" />
      ) : items.length === 0 ? (
        <div className="space-y-3 rounded-lg border-2 border-dashed border-border p-8 text-center">
          <p className="display text-3xl">{t('empty_title')}</p>
          <p className="text-text-secondary">{t('empty_body')}</p>
          <Button asChild variant="outline" className="min-h-11">
            <Link href="/calendario">{t('empty_cta')}</Link>
          </Button>
        </div>
      ) : (
        <>
          <p className="font-mono text-sm font-bold">
            {t('count', { count: items.length, max: RACE_ALERT_LIMIT })}
          </p>
          <ul className="space-y-3">
            {items.map((alert) => (
              <AlertRow key={alert.id} alert={alert} />
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
