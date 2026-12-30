import {
  DorsalDetail,
  DorsalListResponse,
  MyDorsal,
  MyListingsResponse,
  PublishDorsalInput,
  PublishDorsalResponse,
  type SearchDorsalsQuery,
} from '@dorsal/schemas';
import type { HttpClient } from '../http';
import type { DorsalsPort } from '../ports';

export class DorsalsHttpAdapter implements DorsalsPort {
  constructor(private http: HttpClient) {}

  async search(query: SearchDorsalsQuery): Promise<DorsalListResponse> {
    const raw = await this.http.get<unknown>('api/v1/dorsals', { query, auth: false });
    return DorsalListResponse.parse(raw);
  }

  async getById(id: string): Promise<DorsalDetail> {
    const raw = await this.http.get<unknown>(`api/v1/dorsals/${id}`, { auth: false });
    return DorsalDetail.parse(raw);
  }

  async listMine(): Promise<MyListingsResponse> {
    const raw = await this.http.get<unknown>('api/v1/me/dorsals');
    return MyListingsResponse.parse(raw);
  }

  async getMine(id: string): Promise<MyDorsal> {
    const raw = await this.http.get<unknown>(`api/v1/me/dorsals/${id}`);
    return MyDorsal.parse(raw);
  }

  async update(id: string, input: PublishDorsalInput): Promise<MyDorsal> {
    const validated = PublishDorsalInput.parse(input);
    const raw = await this.http.put<unknown>(`api/v1/me/dorsals/${id}`, { body: validated });
    return MyDorsal.parse(raw);
  }

  async withdraw(id: string): Promise<void> {
    await this.http.delete(`api/v1/me/dorsals/${id}`);
  }

  async restore(id: string, publish: boolean): Promise<void> {
    await this.http.post(`api/v1/me/dorsals/${id}/restore`, { query: { publish } });
  }

  async publish(input: PublishDorsalInput): Promise<PublishDorsalResponse> {
    const validated = PublishDorsalInput.parse(input);
    const raw = await this.http.post<unknown>('api/v1/dorsals', { body: validated });
    return PublishDorsalResponse.parse(raw);
  }
}
