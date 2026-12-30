'use client';
import { Button } from '@/components/ui/button';
import { WithdrawDialog } from '@/features/wallet/components/withdraw-dialog.client';
import { useWalletMovements, useWalletSummary } from '@/features/wallet/hooks/use-wallet';
import { cn } from '@/lib/utils';
import { formatPrice } from '@dorsal/domain';
import { WALLET_MIN_WITHDRAWAL_EUR, type WalletMovement } from '@dorsal/schemas';
import { ArrowDownToLine, ArrowUpFromLine, CreditCard, Trophy, Undo2, Wallet } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import Link from 'next/link';
import { useState } from 'react';

const ICONS = {
  SALE_RELEASED: Trophy,
  WITHDRAWAL: ArrowUpFromLine,
  PURCHASE: CreditCard,
  REFUND: Undo2,
} as const;

// Las compras y sus reembolsos van a la tarjeta: no tocan el saldo y están en «Compras y ventas».
const OUTSIDE_BALANCE: readonly string[] = ['PURCHASE', 'REFUND'];

function MovementRow({ movement }: { movement: WalletMovement }) {
  const t = useTranslations('wallet');
  const locale = useLocale();
  const Icon = ICONS[movement.type];
  const incoming = movement.amount >= 0;

  return (
    <li className="flex items-center gap-3 py-3">
      <span
        aria-hidden="true"
        className={cn(
          'grid size-10 shrink-0 place-items-center rounded-full',
          incoming ? 'bg-olive-subtle text-olive' : 'bg-bg-elevated text-text-secondary',
        )}
      >
        <Icon className="size-5" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold">
          {movement.description ?? t(`type_${movement.type}`)}
        </p>
        <p className="font-mono text-xs text-text-secondary">
          {new Intl.DateTimeFormat(locale, { dateStyle: 'medium' }).format(
            new Date(movement.created_at),
          )}
          {movement.status === 'PENDING' ? ` · ${t('status_pending')}` : ''}
        </p>
      </div>
      <p
        className={cn('font-mono text-sm font-bold', incoming ? 'text-olive' : 'text-text-primary')}
      >
        {movement.amount >= 0 ? '+' : ''}
        {formatPrice(movement.amount)}
      </p>
    </li>
  );
}

/** Saldo, retirada al banco y movimientos. */
export function WalletPage() {
  const t = useTranslations('wallet');
  const summary = useWalletSummary();
  const movements = useWalletMovements();
  const [withdrawOpen, setWithdrawOpen] = useState(false);

  if (summary.isError) {
    return (
      <p role="alert" className="text-sm text-red-500 dark:text-red-400">
        {t('load_error')}
      </p>
    );
  }

  const available = summary.data?.available_amount ?? 0;
  const items = (movements.data?.items ?? []).filter(
    (movement) => !OUTSIDE_BALANCE.includes(movement.type),
  );

  return (
    <div className="space-y-8">
      <header>
        <h2 className="display flex items-center gap-3 text-4xl">
          <Wallet aria-hidden="true" className="size-10 text-coral" />
          {t('title')}
        </h2>
        <p className="mt-2 text-text-secondary">{t('intro')}</p>
      </header>

      <section
        aria-label={t('balance_label')}
        className="grid gap-4 md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]"
      >
        <div className="rounded-lg border-2 border-ink bg-paper p-6 text-ink shadow-card">
          <p className="font-mono text-xs font-bold uppercase">{t('available')}</p>
          <p className="display mt-1 text-7xl" aria-live="polite">
            {summary.isLoading ? '—' : formatPrice(available)}
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Button
              type="button"
              className="min-h-11 gap-2"
              disabled={!summary.data?.payouts_enabled || available < WALLET_MIN_WITHDRAWAL_EUR}
              onClick={() => setWithdrawOpen(true)}
            >
              <ArrowDownToLine aria-hidden="true" />
              {t('withdraw')}
            </Button>
          </div>
          {summary.data?.payouts_enabled && available < WALLET_MIN_WITHDRAWAL_EUR ? (
            <p className="mt-3 text-sm">
              {t('withdraw_min', { min: formatPrice(WALLET_MIN_WITHDRAWAL_EUR) })}
            </p>
          ) : null}
          {summary.data && !summary.data.payouts_enabled ? (
            <p className="mt-3 text-sm">
              {t('payouts_disabled')}{' '}
              <Link href="/vender/onboarding" className="font-bold underline">
                {t('payouts_setup')}
              </Link>
            </p>
          ) : null}
        </div>
        <div className="rounded-lg border border-border bg-bg-card p-6">
          <p className="font-mono text-xs font-bold uppercase text-text-secondary">
            {t('pending')}
          </p>
          <p className="display mt-1 text-4xl">
            {summary.isLoading ? '—' : formatPrice(summary.data?.pending_amount ?? 0)}
          </p>
          <p className="mt-2 text-sm text-text-secondary">{t('pending_hint')}</p>
        </div>
      </section>

      <section>
        <h2 className="display text-3xl">{t('movements_title')}</h2>
        {movements.isLoading ? (
          <p className="mt-3 text-sm text-text-secondary">{t('loading')}</p>
        ) : items.length === 0 ? (
          <p className="mt-3 rounded-lg border-2 border-dashed border-border p-6 text-center text-text-secondary">
            {t('movements_empty')}
          </p>
        ) : (
          <ul className="mt-2 divide-y divide-border">
            {items.map((movement) => (
              <MovementRow key={movement.id} movement={movement} />
            ))}
          </ul>
        )}
      </section>

      <WithdrawDialog open={withdrawOpen} onOpenChange={setWithdrawOpen} available={available} />
    </div>
  );
}
