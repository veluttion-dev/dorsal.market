'use client';
import { useApi } from '@/lib/api-client';
import { NotFoundError } from '@dorsal/api-client';
import type { PostDisputeMessageInput } from '@dorsal/schemas';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useSession } from 'next-auth/react';
import { transactionKeys } from './keys';

/**
 * Hilo de la disputa de una operación (comprador o vendedor). El back responde 404 si la
 * operación no tiene disputa: no se reintenta y la página lo trata como «sin disputa».
 */
export function useDisputeThread(
  transactionId: string | null | undefined,
  options: { enabled?: boolean } = {},
) {
  const api = useApi();
  const session = useSession();
  const userId = session.data?.user?.id;
  return useQuery({
    queryKey: transactionKeys.disputeThread(userId ?? '', transactionId ?? ''),
    queryFn: () => api.transactions.getDisputeThread(transactionId as string),
    enabled: Boolean(userId && transactionId) && (options.enabled ?? true),
    retry: (failureCount, error) => !(error instanceof NotFoundError) && failureCount < 2,
    refetchInterval: 10_000,
  });
}

export function usePostDisputeMessage(transactionId: string) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: PostDisputeMessageInput) =>
      api.transactions.postDisputeMessage(transactionId, input),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['transactions', 'dispute-thread'] });
      void qc.invalidateQueries({ queryKey: ['transactions', 'my-disputes'] });
    },
  });
}

/**
 * Sube una imagen para el próximo mensaje del hilo y devuelve su clave (`image_key`).
 * Admite varias subidas en paralelo con `mutateAsync`; no refresca nada hasta enviar.
 */
export function useUploadDisputeImage(transactionId: string) {
  const api = useApi();
  return useMutation({
    mutationFn: async (file: File) =>
      (await api.transactions.uploadDisputeImage(transactionId, file)).image_key,
  });
}
