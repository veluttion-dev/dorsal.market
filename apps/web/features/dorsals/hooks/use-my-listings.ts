'use client';
import { useApi } from '@/lib/api-client';
import { useQuery } from '@tanstack/react-query';
import { useSession } from 'next-auth/react';

export function useMyListings() {
  const api = useApi();
  const userId = useSession().data?.user?.id;
  return useQuery({
    // Bajo `dorsals`: publicar un dorsal invalida también esta lista.
    queryKey: ['dorsals', 'mine', userId ?? ''],
    queryFn: () => api.dorsals.listMine(),
    enabled: Boolean(userId),
    refetchInterval: 15_000,
  });
}
