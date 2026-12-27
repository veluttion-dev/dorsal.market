import type {
  DorsalDetail,
  DorsalListResponse,
  MyListingsResponse,
  PublishDorsalInput,
  PublishDorsalResponse,
  SearchDorsalsQuery,
} from '@dorsal/schemas';

export interface DorsalsPort {
  search(query: SearchDorsalsQuery): Promise<DorsalListResponse>;
  getById(id: string): Promise<DorsalDetail>;
  listMine(): Promise<MyListingsResponse>;
  publish(input: PublishDorsalInput): Promise<PublishDorsalResponse>;
}
