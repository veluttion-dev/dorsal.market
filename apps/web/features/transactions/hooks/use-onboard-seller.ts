'use client';
import { useApi } from '@/lib/api-client';
import type { SellerCountry } from '@dorsal/schemas';
import { useMutation } from '@tanstack/react-query';

export function useOnboardSeller() {
  const api = useApi();
  return useMutation({
    mutationFn: (country?: SellerCountry) => api.transactions.onboardSeller(country),
  });
}
