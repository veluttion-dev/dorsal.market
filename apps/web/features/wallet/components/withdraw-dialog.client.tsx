'use client';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useWithdraw } from '@/features/wallet/hooks/use-wallet';
import { parseAmount } from '@/features/wallet/lib/amount';
import { formatPrice } from '@dorsal/domain';
import { WALLET_MIN_WITHDRAWAL_EUR, WithdrawInput } from '@dorsal/schemas';
import { useTranslations } from 'next-intl';
import { useRef, useState } from 'react';
import { toast } from 'sonner';

/** Retirar saldo a la cuenta bancaria registrada en Stripe. */
export function WithdrawDialog({
  open,
  onOpenChange,
  available,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  available: number;
}) {
  const t = useTranslations('wallet');
  const withdraw = useWithdraw();
  const [amountText, setAmountText] = useState('');
  const [error, setError] = useState<string | null>(null);
  // Reintentar el mismo importe reutiliza la clave: si el primer envío llegó, no se retira dos veces.
  const attempt = useRef<{ amount: number; key: string } | null>(null);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    const amount = parseAmount(amountText);
    const next = Number.isNaN(amount)
      ? t('err_amount')
      : amount < WALLET_MIN_WITHDRAWAL_EUR
        ? t('err_amount_min', { min: formatPrice(WALLET_MIN_WITHDRAWAL_EUR) })
        : amount > available
          ? t('err_amount_available')
          : null;
    setError(next);
    if (next) return;

    const input = WithdrawInput.safeParse({ amount });
    if (!input.success) return;
    if (attempt.current?.amount !== amount) {
      attempt.current = { amount, key: crypto.randomUUID() };
    }
    try {
      await withdraw.mutateAsync({ input: input.data, idempotencyKey: attempt.current.key });
      attempt.current = null;
      toast.success(t('withdraw_ok'));
      setAmountText('');
      onOpenChange(false);
    } catch {
      toast.error(t('err_generic'));
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-brand text-3xl uppercase">{t('withdraw_title')}</DialogTitle>
          <DialogDescription>
            {t('withdraw_description', { available: formatPrice(available) })}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} noValidate className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="withdraw-amount">{t('amount')}</Label>
            <div className="flex gap-2">
              <Input
                id="withdraw-amount"
                value={amountText}
                inputMode="decimal"
                placeholder="0,00"
                onChange={(event) => setAmountText(event.target.value)}
                aria-invalid={Boolean(error)}
              />
              <Button
                type="button"
                variant="outline"
                className="shrink-0"
                onClick={() => setAmountText(String(available).replace('.', ','))}
              >
                {t('amount_all')}
              </Button>
            </div>
            {error ? <p className="text-sm text-red-500 dark:text-red-400">{error}</p> : null}
          </div>

          <p className="text-xs text-text-secondary">{t('withdraw_note')}</p>
          <Button type="submit" className="min-h-11 w-full" disabled={withdraw.isPending}>
            {withdraw.isPending ? t('submitting') : t('submit_withdraw')}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
