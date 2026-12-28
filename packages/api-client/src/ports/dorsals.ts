import type {
  DorsalDetail,
  DorsalListResponse,
  MyDorsal,
  MyListingsResponse,
  PublishDorsalInput,
  PublishDorsalResponse,
  SearchDorsalsQuery,
} from '@dorsal/schemas';

export interface DorsalsPort {
  search(query: SearchDorsalsQuery): Promise<DorsalListResponse>;
  getById(id: string): Promise<DorsalDetail>;
  listMine(): Promise<MyListingsResponse>;
  getMine(id: string): Promise<MyDorsal>;
  update(id: string, input: PublishDorsalInput): Promise<MyDorsal>;
  publish(input: PublishDorsalInput): Promise<PublishDorsalResponse>;
}
