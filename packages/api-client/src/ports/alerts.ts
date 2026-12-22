import type { CreateRaceAlertInput, RaceAlert, RaceAlertList } from '@dorsal/schemas';

export interface AlertsPort {
  /** Sigue una carrera. Si ya se sigue, devuelve la alerta existente (reactivada). */
  create(input: CreateRaceAlertInput): Promise<RaceAlert>;
  list(): Promise<RaceAlertList>;
  /** Pausa (`false`) o reanuda (`true`) una alerta. */
  setActive(alertId: string, active: boolean): Promise<RaceAlert>;
  remove(alertId: string): Promise<void>;
}
