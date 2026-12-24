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
import { useTopUp } from '@/features/wallet/hooks/use-wallet';
import { parseAmount } from '@/features/wallet/lib/amount';
import { cn } from '@/lib/utils';
import { formatPrice } from '@dorsal/domain';
import { TopUpInput, WALLET_MAX_TOP_UP_EUR, WALLET_MIN_TOP_UP_EUR } from '@dorsal/schemas';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { toast } from 'sonner';

const PRESETS = [10, 25, 50, 100] as const;

/** Meter dinero en el wallet. */
export function TopUpDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const t = useTranslations('wallet');
  const topUp = useTopUp();
  const [amountText, setAmountText] = useState('25');
  const [error, setError] = useState<string | null>(null);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    const amount = parseAmount(amountText);
    if (Number.isNaN(amount)) return setError(t('err_amount'));
    if (amount < WALLET_MIN_TOP_UP_EUR)
      return setError(t('err_amount_min', { min: formatPrice(WALLET_MIN_TOP_UP_EUR) }));
    if (amount > WALLET_MAX_TOP_UP_EUR)
      return setError(t('err_amount_max', { max: formatPrice(WALLET_MAX_TOP_UP_EUR) }));
    setError(null);

    const input = TopUpInput.safeParse({ amount });
    if (!input.success) return;
    try {
      await topUp.mutateAsync(input.data);
      toast.success(t('topup_ok', { amount: formatPrice(amount) }));
      onOpenChange(false);
    } catch {
      toast.error(t('err_generic'));
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-brand text-3xl uppercase">{t('topup_title')}</DialogTitle>
          <DialogDescription>{t('topup_description')}</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} noValidate className="space-y-4">
          <div className="grid grid-cols-4 gap-2">
            {PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                aria-pressed={parseAmount(amountText) === preset}
                onClick={() => setAmountText(String(preset))}
                className={cn(
                  'min-h-12 rounded-lg border-2 text-sm font-bold transition',
                  parseAmount(amountText) === preset
                    ? 'border-text-primary bg-bg-elevated'
                    : 'border-border text-text-secondary hover:border-border-hover',
                )}
              >
                {formatPrice(preset)}
              </button>
            ))}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="topup-amount">{t('topup_amount')}</Label>
            <Input
              id="topup-amount"
              value={amountText}
              inputMode="decimal"
              onChange={(event) => setAmountText(event.target.value)}
              aria-invalid={Boolean(error)}
            />
            {error ? <p className="text-sm text-red-500 dark:text-red-400">{error}</p> : null}
          </div>
          <Button type="submit" className="min-h-11 w-full" disabled={topUp.isPending}>
            {topUp.isPending ? t('submitting') : t('submit_topup')}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
