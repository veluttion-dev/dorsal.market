import { z } from 'zod';
import { IsoDateTime, Uuid } from './common';

export const RACE_ALERT_NAME_MIN = 3;
export const RACE_ALERT_NAME_MAX = 120;
/** Alertas por usuario (el back responde 422 al pasarse). */
export const RACE_ALERT_LIMIT = 20;

/**
 * Clave con la que el back casa alertas y dorsales: sin tildes, en minúsculas y con los signos
 * convertidos en un solo espacio. Debe dar lo mismo que `normalize_race_name` del back.
 */
export function normalizeRaceName(name: string): string {
  return name
    .normalize('NFKD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

/** El nombre debe tener al menos 3 letras o dígitos, sin contar espacios ni signos. */
export function hasEnoughRaceNameChars(name: string): boolean {
  return normalizeRaceName(name).replace(/ /g, '').length >= RACE_ALERT_NAME_MIN;
}

/** Una alerta cubre una carrera si su clave aparece en la de la carrera como palabras completas. */
export function raceAlertMatches(alertName: string, raceName: string): boolean {
  const alertKey = normalizeRaceName(alertName);
  if (!alertKey) return false;
  return ` ${normalizeRaceName(raceName)} `.includes(` ${alertKey} `);
}

export const RaceAlert = z.object({
  id: Uuid,
  race_name: z.string(),
  /** Falso mientras la alerta está en pausa: no avisa pero se conserva. */
  active: z.boolean(),
  created_at: IsoDateTime,
  last_notified_at: IsoDateTime.nullable().default(null),
});
export type RaceAlert = z.infer<typeof RaceAlert>;

export const RaceAlertList = z.object({
  items: z.array(RaceAlert),
  total: z.number().int().nonnegative(),
});
export type RaceAlertList = z.infer<typeof RaceAlertList>;

export const CreateRaceAlertInput = z.object({
  race_name: z
    .string()
    .trim()
    .min(RACE_ALERT_NAME_MIN)
    .max(RACE_ALERT_NAME_MAX)
    .refine(hasEnoughRaceNameChars, { message: 'Escribe al menos 3 letras o números' }),
});
export type CreateRaceAlertInput = z.infer<typeof CreateRaceAlertInput>;

export const UpdateRaceAlertInput = z.object({ active: z.boolean() });
export type UpdateRaceAlertInput = z.infer<typeof UpdateRaceAlertInput>;
