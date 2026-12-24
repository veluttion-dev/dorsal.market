'use client';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { RACE_ALERT_LIMIT } from '@dorsal/schemas';
import { Bell, BellRing } from 'lucide-react';
import { useSession } from 'next-auth/react';
import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { toast } from 'sonner';
import {
  followStateOf,
  useDeleteAlert,
  useFollowRace,
  useRaceAlerts,
} from '../hooks/use-race-alerts';

/**
 * «Avisarme» de una carrera: crea o quita la alerta del usuario. Sin sesión lleva a iniciarla y
 * vuelve a la misma página. Si otra alerta más general ya cubre la carrera, lleva a gestionarlas.
 */
export function FollowRaceButton({
  raceName,
  className,
}: {
  raceName: string;
  className?: string | undefined;
}) {
  const t = useTranslations('alerts');
  const session = useSession();
  const pathname = usePathname();
  const alerts = useRaceAlerts();
  const follow = useFollowRace();
  const remove = useDeleteAlert();

  const base = cn('min-h-11 gap-1.5 bg-transparent', className);

  if (session.status !== 'authenticated') {
    if (session.status === 'loading') {
      return (
        <Button type="button" size="sm" variant="outline" className={base} disabled>
          <Bell aria-hidden="true" />
          {t('follow')}
        </Button>
      );
    }
    return (
      <Button asChild size="sm" variant="outline" className={base}>
        <Link
          href={`/login?callbackUrl=${encodeURIComponent(pathname)}`}
          aria-label={t('login_aria', { race: raceName })}
        >
          <Bell aria-hidden="true" />
          {t('follow')}
        </Link>
      </Button>
    );
  }

  const list = alerts.data?.items ?? [];
  const state = followStateOf(list, raceName);

  if (state.kind === 'covered') {
    return (
      <Button asChild size="sm" variant="outline" className={cn(base, 'border-text-primary')}>
        <Link
          href="/perfil/alertas"
          aria-label={t('covered_aria', { race: raceName, alert: state.alert.race_name })}
        >
          <BellRing aria-hidden="true" />
          {t('following')}
        </Link>
      </Button>
    );
  }

  const following = state.kind === 'following';
  const busy = follow.isPending || remove.isPending;

  function toggle() {
    if (state.kind === 'following') {
      remove.mutate(state.alert.id, {
        onSuccess: () => toast.success(t('unfollowed_toast', { race: raceName })),
        onError: () => toast.error(t('error')),
      });
      return;
    }
    if (list.length >= RACE_ALERT_LIMIT && !list.some((a) => !a.active)) {
      toast.error(t('limit', { max: RACE_ALERT_LIMIT }));
      return;
    }
    follow.mutate(raceName, {
      onSuccess: () => toast.success(t('followed_toast', { race: raceName })),
      onError: () =>
        toast.error(
          list.length >= RACE_ALERT_LIMIT ? t('limit', { max: RACE_ALERT_LIMIT }) : t('error'),
        ),
    });
  }

  return (
    <Button
      type="button"
      size="sm"
      variant="outline"
      className={cn(base, following && 'border-text-primary')}
      aria-pressed={following}
      aria-label={
        following ? t('unfollow_aria', { race: raceName }) : t('follow_aria', { race: raceName })
      }
      disabled={busy || alerts.isLoading}
      onClick={toggle}
    >
      {following ? <BellRing aria-hidden="true" /> : <Bell aria-hidden="true" />}
      {following ? t('following') : t('follow')}
    </Button>
  );
}
