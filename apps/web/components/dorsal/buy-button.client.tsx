'use client';
import { Button } from '@/components/ui/button';
import { useMe } from '@/features/users/hooks/use-me';
import { trackEvent } from '@/lib/track';
import { type DorsalStatus, minSaleDate } from '@dorsal/schemas';
import { ShoppingCart } from 'lucide-react';
import { useSession } from 'next-auth/react';
import { useTranslations } from 'next-intl';
import Link from 'next/link';

export function BuyButton({
  dorsalId,
  sellerId,
  status,
  raceDate,
}: {
  dorsalId: string;
  sellerId: string;
  status: DorsalStatus;
  raceDate?: string | null;
}) {
  const t = useTranslations('buy_button');
  const { data, status: sessionStatus } = useSession();
  const me = useMe();
  const userId = data?.user?.id ?? null;
  const localUserId = me.data?.id ?? userId;
  const checkoutHref = `/compra/checkout/${dorsalId}`;
  const unavailableReason =
    status !== 'published'
      ? 'not_available'
      : raceDate && raceDate < minSaleDate()
        ? 'too_late'
        : sessionStatus === 'loading' || (userId && me.isLoading)
          ? 'checking_profile'
          : localUserId === sellerId
            ? 'own_dorsal'
            : null;

  if (unavailableReason) {
    return (
      <Button type="button" size="lg" className="w-full" disabled>
        <ShoppingCart />
        {t(unavailableReason)}
      </Button>
    );
  }

  const href = userId ? checkoutHref : `/login?callbackUrl=${encodeURIComponent(checkoutHref)}`;

  return (
    <Button asChild size="lg" className="w-full">
      <Link href={href} onClick={() => trackEvent('buy_clicked')}>
        <ShoppingCart />
        {t('buy')}
      </Link>
    </Button>
  );
}
