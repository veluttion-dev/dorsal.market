'use client';
import { useApi } from '@/lib/api-client';
import { type RaceAlert, normalizeRaceName, raceAlertMatches } from '@dorsal/schemas';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useSession } from 'next-auth/react';

// Con las alertas simuladas (MSW) la primera petición puede salir antes de que arranque el worker: se reintenta.
const RETRY = { retry: 3, retryDelay: 400 } as const;

export const alertKeys = {
  all: ['alerts'] as const,
  list: (userId: string) => ['alerts', userId] as const,
};

/** Alertas del usuario con sesión; sin sesión no se pide nada. */
export function useRaceAlerts() {
  const api = useApi();
  const userId = useSession().data?.user?.id;
  return useQuery({
    queryKey: alertKeys.list(userId ?? ''),
    queryFn: () => api.alerts.list(),
    enabled: Boolean(userId),
    staleTime: 15_000,
    ...RETRY,
  });
}

export function useFollowRace() {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (raceName: string) => api.alerts.create({ race_name: raceName }),
    onSuccess: () => qc.invalidateQueries({ queryKey: alertKeys.all }),
  });
}

export function useSetAlertActive() {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, active }: { id: string; active: boolean }) =>
      api.alerts.setActive(id, active),
    onSuccess: () => qc.invalidateQueries({ queryKey: alertKeys.all }),
  });
}

export function useDeleteAlert() {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.alerts.remove(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: alertKeys.all }),
  });
}

export type FollowState =
  /** No hay ninguna alerta activa que cubra la carrera. */
  | { kind: 'idle' }
  /** El usuario tiene una alerta activa con este mismo nombre. */
  | { kind: 'following'; alert: RaceAlert }
  /** Otra alerta activa, más general («valencia»), ya cubre la carrera. */
  | { kind: 'covered'; alert: RaceAlert };

/** Cómo está una carrera respecto a las alertas del usuario. */
export function followStateOf(alerts: RaceAlert[], raceName: string): FollowState {
  const key = normalizeRaceName(raceName);
  const exact = alerts.find((a) => a.active && normalizeRaceName(a.race_name) === key);
  if (exact) return { kind: 'following', alert: exact };
  const covering = alerts.find((a) => a.active && raceAlertMatches(a.race_name, raceName));
  return covering ? { kind: 'covered', alert: covering } : { kind: 'idle' };
}

/** Alerta con el mismo nombre normalizado, activa o en pausa (el back la reactiva al volver a seguir). */
export function exactAlertOf(alerts: RaceAlert[], raceName: string) {
  const key = normalizeRaceName(raceName);
  return alerts.find((a) => normalizeRaceName(a.race_name) === key);
}
