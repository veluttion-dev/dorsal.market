import { UsageSummary } from '@dorsal/schemas';
import type { HttpClient } from '../http';
import type { UsagePort } from '../ports';

export class UsageHttpAdapter implements UsagePort {
  constructor(private http: HttpClient) {}

  async getSummary(days: number): Promise<UsageSummary> {
    const raw = await this.http.get<unknown>('api/v1/admin/usage', { query: { days } });
    return UsageSummary.parse(raw);
  }
}
