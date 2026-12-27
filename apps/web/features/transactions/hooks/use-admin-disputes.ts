'use client';
import { useApi } from '@/lib/api-client';
import { ForbiddenError, NotFoundError } from '@dorsal/api-client';
import type {
  AssignDisputeInput,
  DisputeListFilter,
  PostDisputeMessageInput,
  ResolveDisputeInput,
} from '@dorsal/schemas';
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useSession } from 'next-auth/react';

type AdminDisputesQuery = {
  status?: DisputeListFilter;
  mine?: boolean;
  page?: number;
  page_size?: number;
};

export const adminDisputeKeys = {
  all: ['admin', 'disputes'] as const,
  list: (userId: string, query?: AdminDisputesQuery) =>
    ['admin', 'disputes', 'list', userId, query ?? {}] as const,
  detail: (userId: string, disputeId: string) =>
    ['admin', 'disputes', 'detail', userId, disputeId] as const,
};

// 403 (sin grupo admin) y 404 (disputa inexistente) no cambian al reintentar.
function retryUnlessDenied(failureCount: number, error: unknown) {
  if (error instanceof NotFoundError || error instanceof ForbiddenError) return false;
  return failureCount < 2;
}

/** Hook interno: id del admin y si la sesión tiene el grupo `admin` (solo para la UI). */
function useAdminSession() {
  const session = useSession();
  const user = session.data?.user;
  return { userId: user?.id, isAdmin: user?.isAdmin === true };
}

export function useAdminDisputes(query?: AdminDisputesQuery) {
  const api = useApi();
  const { userId, isAdmin } = useAdminSession();
  return useQuery({
    queryKey: adminDisputeKeys.list(userId ?? '', query),
    queryFn: () => api.transactions.listAdminDisputes(query),
    enabled: Boolean(userId) && isAdmin,
    placeholderData: keepPreviousData,
    retry: retryUnlessDenied,
  });
}

export function useAdminDispute(disputeId: string | null | undefined) {
  const api = useApi();
  const { userId, isAdmin } = useAdminSession();
  return useQuery({
    queryKey: adminDisputeKeys.detail(userId ?? '', disputeId ?? ''),
    queryFn: () => api.transactions.getAdminDispute(disputeId as string),
    enabled: Boolean(userId && disputeId) && isAdmin,
    retry: retryUnlessDenied,
    refetchInterval: 10_000,
  });
}

export function usePostAdminDisputeMessage(disputeId: string) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: PostDisputeMessageInput) =>
      api.transactions.postAdminDisputeMessage(disputeId, input),
    onSuccess: () => {
      // El primer mensaje del admin pasa la disputa a «en revisión»: cambia también el listado.
      void qc.invalidateQueries({ queryKey: adminDisputeKeys.all });
      void qc.invalidateQueries({ queryKey: ['transactions', 'dispute-thread'] });
      void qc.invalidateQueries({ queryKey: ['transactions', 'my-disputes'] });
    },
  });
}

/** Sube una imagen para el próximo mensaje del administrador y devuelve su clave. */
export function useUploadAdminDisputeImage(disputeId: string) {
  const api = useApi();
  return useMutation({
    mutationFn: async (file: File) =>
      (await api.transactions.uploadAdminDisputeImage(disputeId, file)).image_key,
  });
}

export function useResolveDispute(disputeId: string) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: ResolveDisputeInput) => api.transactions.resolveDispute(disputeId, input),
    onSuccess: () => {
      // Resolver cierra el hilo y mueve la operación a RELEASED_TO_SELLER / REFUNDED_TO_BUYER.
      void qc.invalidateQueries({ queryKey: adminDisputeKeys.all });
      void qc.invalidateQueries({ queryKey: ['transactions'] });
    },
  });
}

/** Administradores a los que se puede pasar una disputa. */
export function useAdmins() {
  const api = useApi();
  const { userId, isAdmin } = useAdminSession();
  return useQuery({
    queryKey: ['admin', 'admins', userId ?? ''],
    queryFn: () => api.transactions.listAdmins(),
    enabled: Boolean(userId) && isAdmin,
    retry: retryUnlessDenied,
  });
}

export function useAssignDispute() {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ disputeId, ...input }: AssignDisputeInput & { disputeId: string }) =>
      api.transactions.assignDispute(disputeId, input),
    // También si falla: un 409 significa que otro se adelantó y hay que ver quién.
    onSettled: () => qc.invalidateQueries({ queryKey: adminDisputeKeys.all }),
  });
}
