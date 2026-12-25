import { beforeEach, describe, expect, it, vi } from 'vitest';
import { getDorsalDetail } from '../get-detail';

const getById = vi.hoisted(() => vi.fn());

vi.mock('@/lib/api', () => ({ getServerApi: async () => ({ dorsals: { getById } }) }));

describe('getDorsalDetail', () => {
  beforeEach(() => getById.mockReset());

  it('treats an id that is not a UUID as missing, without calling the API', async () => {
    await expect(getDorsalDetail('no-es-un-id')).resolves.toBeNull();
    expect(getById).not.toHaveBeenCalled();
  });

  it('asks the API for a well formed id', async () => {
    getById.mockResolvedValue({ id: 'x' });
    await expect(getDorsalDetail('00000000-0000-4000-8000-000000000006')).resolves.toEqual({
      id: 'x',
    });
  });
});
