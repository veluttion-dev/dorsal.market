import {
  CreateRaceAlertInput,
  RaceAlert,
  RaceAlertList,
  UpdateRaceAlertInput,
} from '@dorsal/schemas';
import type { HttpClient } from '../http';
import type { AlertsPort } from '../ports';

/** Alertas de carrera: `api/v1/alerts*` (ADR-046 del back). Todas las rutas piden sesión. */
export class AlertsHttpAdapter implements AlertsPort {
  constructor(private http: HttpClient) {}

  async create(input: CreateRaceAlertInput) {
    return RaceAlert.parse(
      await this.http.post('api/v1/alerts', { body: CreateRaceAlertInput.parse(input) }),
    );
  }

  async list() {
    return RaceAlertList.parse(await this.http.get('api/v1/alerts'));
  }

  async setActive(alertId: string, active: boolean) {
    return RaceAlert.parse(
      await this.http.patch(`api/v1/alerts/${alertId}`, {
        body: UpdateRaceAlertInput.parse({ active }),
      }),
    );
  }

  async remove(alertId: string) {
    await this.http.delete(`api/v1/alerts/${alertId}`);
  }
}
