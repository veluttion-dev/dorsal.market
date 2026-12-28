'use client';
import { useApi } from '@/lib/api-client';
import type { PublishDorsalInput } from '@dorsal/schemas';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useSession } from 'next-auth/react';

export function useMyDorsal(id: string) {
  const api = useApi();
  const userId = useSession().data?.user?.id;
  return useQuery({
    queryKey: ['dorsals', 'mine', userId ?? '', id],
    queryFn: () => api.dorsals.getMine(id),
    enabled: Boolean(userId),
    // El formulario arranca con estos datos: un refresco no debe pisar lo que se está escribiendo.
    refetchOnWindowFocus: false,
    gcTime: 0,
  });
}

export function useUpdateDorsal(id: string) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: PublishDorsalInput) => api.dorsals.update(id, input),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['dorsals'] });
    },
  });
}
