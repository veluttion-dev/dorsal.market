'use client';
import { useApi } from '@/lib/api-client';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useSession } from 'next-auth/react';
import { transactionKeys } from './keys';

export function useMyDisputes(query?: { page?: number; page_size?: number }) {
  const api = useApi();
  const session = useSession();
  const userId = session.data?.user?.id;
  return useQuery({
    queryKey: transactionKeys.myDisputes(userId ?? '', query),
    queryFn: () => api.transactions.listMyDisputes(query),
    enabled: Boolean(userId),
    placeholderData: keepPreviousData,
  });
}
