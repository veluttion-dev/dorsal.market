import { formatEventDate } from '@/features/transactions/lib/labels';
import type { TransactionStatus } from '@dorsal/schemas';
import { Clock } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';

/** Plazo que corre ahora mismo y qué pasa cuando vence, contado desde el punto de vista de cada parte. */
export function DeadlineNotice({
  role,
  status,
  sellerDeadline,
  buyerDeadline,
}: {
  role: 'buyer' | 'seller';
  status: TransactionStatus;
  sellerDeadline: string | null;
  buyerDeadline: string | null;
}) {
  const t = useTranslations('deadlines');
  const locale = useLocale();
  const waitingSeller = status === 'PAYMENT_RECEIVED' || status === 'TRANSFER_IN_PROGRESS';
  const waitingBuyer = status === 'TRANSFER_SUBMITTED';
  const date = waitingSeller ? sellerDeadline : waitingBuyer ? buyerDeadline : null;
  if (!date) return null;

  const key = `${waitingSeller ? 'seller_turn' : 'buyer_turn'}_${role}` as const;

  return (
    <div className="flex gap-3 rounded-lg border border-coral/40 bg-coral/10 p-4">
      <Clock aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-accent" />
      <p className="text-sm font-medium">{t(key, { date: formatEventDate(date, locale) })}</p>
    </div>
  );
}
