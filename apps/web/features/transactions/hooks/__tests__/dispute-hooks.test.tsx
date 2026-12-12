import { ForbiddenError, NotFoundError, ServerError } from '@dorsal/api-client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { transactionKeys } from '../keys';
import {
  adminDisputeKeys,
  useAdminDispute,
  useAdminDisputes,
  usePostAdminDisputeMessage,
  useResolveDispute,
  useUploadAdminDisputeImage,
} from '../use-admin-disputes';
import {
  useDisputeThread,
  usePostDisputeMessage,
  useUploadDisputeImage,
} from '../use-dispute-thread';
import { useMyDisputes } from '../use-my-disputes';
import { useOpenDispute } from '../use-open-dispute';

const TX_ID = '11111111-1111-4111-8111-111111111111';
const DISPUTE_ID = '99999999-9999-4999-8999-999999999999';
const USER_ID = 'cognito-sub-1';

const mocks = vi.hoisted(() => ({
  session: { data: null, status: 'unauthenticated' } as {
    data: { user: { id: string; isAdmin?: boolean } } | null;
    status: string;
  },
  api: {
    getDisputeThread: vi.fn(),
    postDisputeMessage: vi.fn(),
    listMyDisputes: vi.fn(),
    openDispute: vi.fn(),
    listAdminDisputes: vi.fn(),
    getAdminDispute: vi.fn(),
    postAdminDisputeMessage: vi.fn(),
    resolveDispute: vi.fn(),
    uploadDisputeImage: vi.fn(),
    uploadAdminDisputeImage: vi.fn(),
  },
}));

vi.mock('@/lib/api-client', () => ({
  useApi: () => ({ transactions: mocks.api }),
}));

vi.mock('next-auth/react', () => ({
  useSession: () => mocks.session,
}));

function setup() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retryDelay: 0 }, mutations: { retry: false } },
  });
  const invalidate = vi.spyOn(queryClient, 'invalidateQueries');
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
  const invalidatedKeys = () => invalidate.mock.calls.map(([filters]) => filters?.queryKey);
  return { queryClient, wrapper, invalidatedKeys };
}

function signIn(isAdmin = false) {
  mocks.session = { data: { user: { id: USER_ID, isAdmin } }, status: 'authenticated' };
}

describe('transactionKeys', () => {
  it('scopes dispute keys by user', () => {
    expect(transactionKeys.disputeThread('u1', TX_ID)).toEqual([
      'transactions',
      'dispute-thread',
      'u1',
      TX_ID,
    ]);
    expect(transactionKeys.myDisputes('u1')).toEqual(['transactions', 'my-disputes', 'u1', {}]);
    expect(transactionKeys.myDisputes('u1', { page: 2 })).toEqual([
      'transactions',
      'my-disputes',
      'u1',
      { page: 2 },
    ]);
  });

  it('scopes admin keys by user under a common prefix', () => {
    expect(adminDisputeKeys.list('a1', { status: 'open' })).toEqual([
      'admin',
      'disputes',
      'list',
      'a1',
      { status: 'open' },
    ]);
    expect(adminDisputeKeys.detail('a1', DISPUTE_ID).slice(0, 2)).toEqual(adminDisputeKeys.all);
  });
});

describe('useDisputeThread', () => {
  beforeEach(() => {
    for (const fn of Object.values(mocks.api)) fn.mockReset();
    mocks.session = { data: null, status: 'unauthenticated' };
  });

  it('does not fetch without session or transaction id', () => {
    const { wrapper } = setup();
    renderHook(() => useDisputeThread(TX_ID), { wrapper });
    signIn();
    renderHook(() => useDisputeThread(null), { wrapper });
    renderHook(() => useDisputeThread(TX_ID, { enabled: false }), { wrapper });

    expect(mocks.api.getDisputeThread).not.toHaveBeenCalled();
  });

  it('fetches the thread of the transaction', async () => {
    signIn();
    mocks.api.getDisputeThread.mockResolvedValueOnce({ dispute_id: DISPUTE_ID });
    const { wrapper } = setup();

    const { result } = renderHook(() => useDisputeThread(TX_ID), { wrapper });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(mocks.api.getDisputeThread).toHaveBeenCalledWith(TX_ID);
  });

  it('does not retry a 404 (no dispute)', async () => {
    signIn();
    mocks.api.getDisputeThread.mockRejectedValue(new NotFoundError({ detail: 'No dispute' }));
    const { wrapper } = setup();

    const { result } = renderHook(() => useDisputeThread(TX_ID), { wrapper });

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(mocks.api.getDisputeThread).toHaveBeenCalledTimes(1);
  });

  it('retries other errors twice', async () => {
    signIn();
    mocks.api.getDisputeThread.mockRejectedValue(new ServerError(500));
    const { wrapper } = setup();

    const { result } = renderHook(() => useDisputeThread(TX_ID), { wrapper });

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(mocks.api.getDisputeThread).toHaveBeenCalledTimes(3);
  });
});

describe('dispute mutations invalidate the right queries', () => {
  beforeEach(() => {
    for (const fn of Object.values(mocks.api)) fn.mockReset();
    signIn(true);
  });

  it('usePostDisputeMessage refreshes threads and my disputes', async () => {
    mocks.api.postDisputeMessage.mockResolvedValueOnce({ id: 'm1' });
    const { wrapper, invalidatedKeys } = setup();

    const { result } = renderHook(() => usePostDisputeMessage(TX_ID), { wrapper });
    result.current.mutate({ body: 'Hola', image_keys: ['disputes/k1'] });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(mocks.api.postDisputeMessage).toHaveBeenCalledWith(TX_ID, {
      body: 'Hola',
      image_keys: ['disputes/k1'],
    });
    expect(invalidatedKeys()).toEqual([
      ['transactions', 'dispute-thread'],
      ['transactions', 'my-disputes'],
    ]);
  });

  it('useOpenDispute refreshes transaction detail, listings, thread and my disputes', async () => {
    mocks.api.openDispute.mockResolvedValueOnce({ id: DISPUTE_ID });
    const { wrapper, invalidatedKeys } = setup();

    const { result } = renderHook(() => useOpenDispute(TX_ID), { wrapper });
    result.current.mutate({ reason: 'El vendedor no contesta' });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(mocks.api.openDispute).toHaveBeenCalledWith(TX_ID, {
      reason: 'El vendedor no contesta',
    });
    expect(invalidatedKeys()).toEqual([
      ['transactions', 'buyer'],
      ['transactions', 'seller'],
      ['transactions', 'purchases'],
      ['transactions', 'sales'],
      ['transactions', 'dispute-thread'],
      ['transactions', 'my-disputes'],
    ]);
  });

  it('does not invalidate anything when opening fails', async () => {
    mocks.api.openDispute.mockRejectedValueOnce(new ForbiddenError());
    const { wrapper, invalidatedKeys } = setup();

    const { result } = renderHook(() => useOpenDispute(TX_ID), { wrapper });
    result.current.mutate({ reason: 'El vendedor no contesta' });

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(invalidatedKeys()).toEqual([]);
  });

  it('usePostAdminDisputeMessage refreshes admin lists and participant views', async () => {
    mocks.api.postAdminDisputeMessage.mockResolvedValueOnce({ id: 'm2' });
    const { wrapper, invalidatedKeys } = setup();

    const { result } = renderHook(() => usePostAdminDisputeMessage(DISPUTE_ID), { wrapper });
    result.current.mutate({ body: 'Necesito más datos', image_keys: [] });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(mocks.api.postAdminDisputeMessage).toHaveBeenCalledWith(DISPUTE_ID, {
      body: 'Necesito más datos',
      image_keys: [],
    });
    expect(invalidatedKeys()).toEqual([
      ['admin', 'disputes'],
      ['transactions', 'dispute-thread'],
      ['transactions', 'my-disputes'],
    ]);
  });

  it('useResolveDispute refreshes admin lists and every transaction query', async () => {
    mocks.api.resolveDispute.mockResolvedValueOnce(undefined);
    const { wrapper, invalidatedKeys } = setup();

    const { result } = renderHook(() => useResolveDispute(DISPUTE_ID), { wrapper });
    result.current.mutate({ resolution: 'buyer', notes: 'Reembolso por falta de prueba' });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(mocks.api.resolveDispute).toHaveBeenCalledWith(DISPUTE_ID, {
      resolution: 'buyer',
      notes: 'Reembolso por falta de prueba',
    });
    expect(invalidatedKeys()).toEqual([['admin', 'disputes'], ['transactions']]);
  });
});

describe('dispute image uploads', () => {
  beforeEach(() => {
    for (const fn of Object.values(mocks.api)) fn.mockReset();
    signIn(true);
  });

  const file = new File(['png'], 'captura.png', { type: 'image/png' });

  it('useUploadDisputeImage uploads by transaction, resolves the key and invalidates nothing', async () => {
    mocks.api.uploadDisputeImage.mockResolvedValueOnce({ image_key: 'disputes/k1' });
    const { wrapper, invalidatedKeys } = setup();

    const { result } = renderHook(() => useUploadDisputeImage(TX_ID), { wrapper });
    const key = await result.current.mutateAsync(file);

    expect(key).toBe('disputes/k1');
    expect(mocks.api.uploadDisputeImage).toHaveBeenCalledWith(TX_ID, file);
    expect(invalidatedKeys()).toEqual([]);
  });

  it('useUploadDisputeImage supports parallel uploads with their own keys', async () => {
    mocks.api.uploadDisputeImage
      .mockResolvedValueOnce({ image_key: 'disputes/a' })
      .mockResolvedValueOnce({ image_key: 'disputes/b' });
    const { wrapper } = setup();

    const { result } = renderHook(() => useUploadDisputeImage(TX_ID), { wrapper });
    const keys = await Promise.all([
      result.current.mutateAsync(file),
      result.current.mutateAsync(new File(['x'], 'otra.png', { type: 'image/png' })),
    ]);

    expect(keys).toEqual(['disputes/a', 'disputes/b']);
  });

  it('useUploadDisputeImage rejects with the API error', async () => {
    const error = new ServerError(503);
    mocks.api.uploadDisputeImage.mockRejectedValueOnce(error);
    const { wrapper } = setup();

    const { result } = renderHook(() => useUploadDisputeImage(TX_ID), { wrapper });

    await expect(result.current.mutateAsync(file)).rejects.toBe(error);
  });

  it('useUploadAdminDisputeImage uploads by dispute id and resolves the key', async () => {
    mocks.api.uploadAdminDisputeImage.mockResolvedValueOnce({ image_key: 'disputes/admin' });
    const { wrapper, invalidatedKeys } = setup();

    const { result } = renderHook(() => useUploadAdminDisputeImage(DISPUTE_ID), { wrapper });
    const key = await result.current.mutateAsync(file);

    expect(key).toBe('disputes/admin');
    expect(mocks.api.uploadAdminDisputeImage).toHaveBeenCalledWith(DISPUTE_ID, file);
    expect(invalidatedKeys()).toEqual([]);
  });
});

describe('useMyDisputes', () => {
  beforeEach(() => {
    for (const fn of Object.values(mocks.api)) fn.mockReset();
  });

  it('waits for the session and then lists with the query', async () => {
    mocks.session = { data: null, status: 'loading' };
    const { wrapper } = setup();
    renderHook(() => useMyDisputes({ page: 2 }), { wrapper });
    expect(mocks.api.listMyDisputes).not.toHaveBeenCalled();

    signIn();
    mocks.api.listMyDisputes.mockResolvedValueOnce({ items: [] });
    const { result } = renderHook(() => useMyDisputes({ page: 2 }), { wrapper });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(mocks.api.listMyDisputes).toHaveBeenCalledWith({ page: 2 });
  });
});

describe('useAdminDisputes / useAdminDispute', () => {
  beforeEach(() => {
    for (const fn of Object.values(mocks.api)) fn.mockReset();
  });

  it('does not call the admin API for a user without the admin group', () => {
    signIn(false);
    const { wrapper } = setup();

    renderHook(() => useAdminDisputes({ status: 'open' }), { wrapper });
    renderHook(() => useAdminDispute(DISPUTE_ID), { wrapper });

    expect(mocks.api.listAdminDisputes).not.toHaveBeenCalled();
    expect(mocks.api.getAdminDispute).not.toHaveBeenCalled();
  });

  it('lists with the filter and loads the detail for an admin', async () => {
    signIn(true);
    mocks.api.listAdminDisputes.mockResolvedValueOnce({ items: [] });
    mocks.api.getAdminDispute.mockResolvedValueOnce({ dispute_id: DISPUTE_ID });
    const { wrapper } = setup();

    const list = renderHook(() => useAdminDisputes({ status: 'resolved', page: 1 }), { wrapper });
    const detail = renderHook(() => useAdminDispute(DISPUTE_ID), { wrapper });

    await waitFor(() => expect(list.result.current.isSuccess).toBe(true));
    await waitFor(() => expect(detail.result.current.isSuccess).toBe(true));
    expect(mocks.api.listAdminDisputes).toHaveBeenCalledWith({ status: 'resolved', page: 1 });
    expect(mocks.api.getAdminDispute).toHaveBeenCalledWith(DISPUTE_ID);
  });

  it('does not load the detail without dispute id', () => {
    signIn(true);
    const { wrapper } = setup();

    renderHook(() => useAdminDispute(undefined), { wrapper });

    expect(mocks.api.getAdminDispute).not.toHaveBeenCalled();
  });

  it.each([
    ['403', new ForbiddenError()],
    ['404', new NotFoundError()],
  ])('does not retry a %s', async (_label, error) => {
    signIn(true);
    mocks.api.getAdminDispute.mockRejectedValue(error);
    const { wrapper } = setup();

    const { result } = renderHook(() => useAdminDispute(DISPUTE_ID), { wrapper });

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(mocks.api.getAdminDispute).toHaveBeenCalledTimes(1);
  });

  it('retries a server error twice', async () => {
    signIn(true);
    mocks.api.listAdminDisputes.mockRejectedValue(new ServerError(503));
    const { wrapper } = setup();

    const { result } = renderHook(() => useAdminDisputes(), { wrapper });

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(mocks.api.listAdminDisputes).toHaveBeenCalledTimes(3);
  });
});
