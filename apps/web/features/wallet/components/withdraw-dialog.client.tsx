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
import { cn } from '@/lib/utils';
import { formatPrice } from '@dorsal/domain';
import {
  IBAN_REGEX,
  WALLET_MIN_WITHDRAWAL_EUR,
  WithdrawInput,
  type WithdrawMethod,
  normalizeIban,
} from '@dorsal/schemas';
import { Landmark } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { toast } from 'sonner';
import { z } from 'zod';

const METHODS: { value: WithdrawMethod; icon: 'bank' | 'paypal' }[] = [
  { value: 'bank', icon: 'bank' },
  { value: 'paypal', icon: 'paypal' },
];

/** Retirar dinero del wallet a una cuenta bancaria o a PayPal. */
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
  const [method, setMethod] = useState<WithdrawMethod>('bank');
  const [destination, setDestination] = useState('');
  const [errors, setErrors] = useState<{ amount?: string; destination?: string }>({});

  function reset() {
    setAmountText('');
    setDestination('');
    setErrors({});
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    const amount = parseAmount(amountText);
    const next: typeof errors = {};
    if (Number.isNaN(amount)) next.amount = t('err_amount');
    else if (amount < WALLET_MIN_WITHDRAWAL_EUR)
      next.amount = t('err_amount_min', { min: formatPrice(WALLET_MIN_WITHDRAWAL_EUR) });
    else if (amount > available) next.amount = t('err_amount_available');

    if (method === 'bank' && !IBAN_REGEX.test(normalizeIban(destination))) {
      next.destination = t('err_iban');
    }
    if (method === 'paypal' && !z.string().email().safeParse(destination.trim()).success) {
      next.destination = t('err_paypal');
    }
    setErrors(next);
    if (next.amount || next.destination) return;

    const input = WithdrawInput.safeParse({ amount, method, destination: destination.trim() });
    if (!input.success) return;
    try {
      await withdraw.mutateAsync(input.data);
      toast.success(t('withdraw_ok'));
      reset();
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
          <fieldset>
            <legend className="mb-2 text-sm font-medium">{t('method')}</legend>
            <div className="grid grid-cols-2 gap-2">
              {METHODS.map(({ value, icon }) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={method === value}
                  onClick={() => {
                    setMethod(value);
                    setDestination('');
                    setErrors((current) => ({
                      ...(current.amount ? { amount: current.amount } : {}),
                    }));
                  }}
                  className={cn(
                    'flex min-h-14 items-center justify-center gap-2 rounded-lg border-2 px-3 text-sm font-bold transition',
                    method === value
                      ? 'border-text-primary bg-bg-elevated'
                      : 'border-border text-text-secondary hover:border-border-hover',
                  )}
                >
                  {icon === 'bank' ? (
                    <Landmark aria-hidden="true" className="size-5" />
                  ) : (
                    <span aria-hidden="true" className="font-black italic text-[#003087]">
                      P
                    </span>
                  )}
                  {t(`method_${value}`)}
                </button>
              ))}
            </div>
          </fieldset>

          <div className="space-y-1.5">
            <Label htmlFor="withdraw-destination">
              {method === 'bank' ? t('iban_label') : t('paypal_label')}
            </Label>
            <Input
              id="withdraw-destination"
              value={destination}
              autoComplete={method === 'bank' ? 'off' : 'email'}
              inputMode={method === 'bank' ? 'text' : 'email'}
              placeholder={method === 'bank' ? 'ES00 0000 0000 0000 0000 0000' : 'tu@correo.com'}
              onChange={(event) => setDestination(event.target.value)}
              aria-invalid={Boolean(errors.destination)}
            />
            {errors.destination ? (
              <p className="text-sm text-red-500 dark:text-red-400">{errors.destination}</p>
            ) : null}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="withdraw-amount">{t('amount')}</Label>
            <div className="flex gap-2">
              <Input
                id="withdraw-amount"
                value={amountText}
                inputMode="decimal"
                placeholder="0,00"
                onChange={(event) => setAmountText(event.target.value)}
                aria-invalid={Boolean(errors.amount)}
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
            {errors.amount ? (
              <p className="text-sm text-red-500 dark:text-red-400">{errors.amount}</p>
            ) : null}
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
