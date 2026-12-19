'use client';
import { useApi } from '@/lib/api-client';
import type { TopUpInput, WithdrawInput } from '@dorsal/schemas';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useSession } from 'next-auth/react';

// Con el wallet simulado (MSW) la primera petición puede salir antes de que arranque el worker: se reintenta.
const RETRY = { retry: 3, retryDelay: 400 } as const;

function useWalletEnabled() {
  const { data } = useSession();
  return Boolean(data?.user?.id);
}

export function useWalletSummary() {
  const api = useApi();
  return useQuery({
    queryKey: ['wallet', 'summary'],
    queryFn: () => api.wallet.getSummary(),
    enabled: useWalletEnabled(),
    staleTime: 15_000,
    ...RETRY,
  });
}

export function useWalletMovements() {
  const api = useApi();
  return useQuery({
    queryKey: ['wallet', 'movements'],
    queryFn: () => api.wallet.listMovements({ page: 1, page_size: 50 }),
    enabled: useWalletEnabled(),
    staleTime: 15_000,
    ...RETRY,
  });
}

export function useWithdraw() {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: WithdrawInput) => api.wallet.withdraw(input),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['wallet'] }),
  });
}

export function useTopUp() {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: TopUpInput) => api.wallet.topUp(input),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['wallet'] }),
  });
}
