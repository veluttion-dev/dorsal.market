'use client';
import { useApi } from '@/lib/api-client';
import { useQuery } from '@tanstack/react-query';

/** Las valoraciones que ha recibido el usuario (con sus comentarios, que son privados). */
export function useMyReviews(userId: string | null | undefined) {
  const api = useApi();

  return useQuery({
    queryKey: ['reviews', 'user', userId],
    queryFn: () => api.reviews.listForUser(userId as string),
    enabled: Boolean(userId),
    staleTime: 30_000,
  });
}
