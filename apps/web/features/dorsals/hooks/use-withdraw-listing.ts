'use client';
import { useApi } from '@/lib/api-client';
import { useMutation, useQueryClient } from '@tanstack/react-query';

export function useWithdrawListing() {
  const api = useApi();
  const queryClient = useQueryClient();
  const refresh = () => queryClient.invalidateQueries({ queryKey: ['dorsals'] });
  return {
    withdraw: useMutation({
      mutationFn: (id: string) => api.dorsals.withdraw(id),
      onSuccess: refresh,
    }),
    restore: useMutation({
      mutationFn: ({ id, publish }: { id: string; publish: boolean }) =>
        api.dorsals.restore(id, publish),
      onSuccess: refresh,
    }),
  };
}
