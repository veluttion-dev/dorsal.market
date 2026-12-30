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
  /** Retira un borrador o un anuncio a la venta. */
  withdraw(id: string): Promise<void>;
  /** Deshace la retirada; `publish` lo vuelve a poner a la venta. */
  restore(id: string, publish: boolean): Promise<void>;
}
