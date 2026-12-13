'use client';
import {
  CheckoutForm,
  loadReservedDorsal,
} from '@/features/transactions/components/checkout-form.client';
import type { DorsalDetail } from '@dorsal/schemas';
import { notFound } from 'next/navigation';
import { useEffect, useState } from 'react';

/**
 * El catálogo ya no devuelve el dorsal: o no existe, o lo tiene reservado esta misma pestaña.
 * Solo en el segundo caso se recupera el pago donde estaba.
 */
export function ReservedCheckout({ dorsalId }: { dorsalId: string }) {
  const [dorsal, setDorsal] = useState<DorsalDetail | null | undefined>(undefined);

  useEffect(() => {
    setDorsal(loadReservedDorsal(dorsalId));
  }, [dorsalId]);

  if (dorsal === undefined) return null;
  if (dorsal === null) notFound();
  return <CheckoutForm dorsal={dorsal} />;
}
