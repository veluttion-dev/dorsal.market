'use client';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { useOnboardSeller } from '@/features/transactions/hooks/use-onboard-seller';
import { useTransactionError } from '@/features/transactions/hooks/use-transaction-error';
import { isTransactionsMocked } from '@/features/transactions/lib/environment';
import { useMe } from '@/features/users/hooks/use-me';
import {
  type PayoutsStatus,
  SELLER_COUNTRIES,
  type SellerCountry,
  type SellerOnboardingResponse,
} from '@dorsal/schemas';
import { useQueryClient } from '@tanstack/react-query';
import { CheckCircle2, ExternalLink, Loader2 } from 'lucide-react';
import { useSession } from 'next-auth/react';
import { useLocale, useTranslations } from 'next-intl';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';

export default function SellerOnboardingPage() {
  const transactionError = useTransactionError();
  const t = useTranslations('onboarding');
  const { data } = useSession();
  const me = useMe();
  const onboard = useOnboardSeller();
  const queryClient = useQueryClient();
  const [lastResult, setLastResult] = useState<SellerOnboardingResponse | null>(null);
  const mockedTransactions = isTransactionsMocked();
  const locale = useLocale();
  const [country, setCountry] = useState<SellerCountry>('ES');
  // Los nombres se calculan en el navegador, que no siempre los escribe como el servidor.
  const [countries, setCountries] = useState<{ code: string; name: string }[]>([
    { code: 'ES', name: 'España' },
  ]);
  useEffect(() => {
    const names = new Intl.DisplayNames([locale], { type: 'region' });
    setCountries(
      SELLER_COUNTRIES.map((code) => ({ code, name: names.of(code) ?? code })).sort((a, b) =>
        a.name.localeCompare(b.name, locale),
      ),
    );
  }, [locale]);
  const status = useSearchParams()?.get('status') ?? null;
  const returnedFromStripe = status === 'complete';
  // Al volver de Stripe se comprueba el estado una vez, sin que la persona tenga que pulsar de nuevo.
  const [checking, setChecking] = useState(returnedFromStripe);
  const checkedOnReturn = useRef(false);
  const { mutateAsync: runOnboarding } = onboard;
  const sessionUserId = data?.user?.id;
  const profileId = me.data?.id;

  // `lastResult` manda mientras no se recargue; si no, el estado viene del perfil (`GET /me`).
  const payouts: PayoutsStatus = lastResult?.charges_enabled
    ? 'enabled'
    : (me.data?.payouts_status ?? 'not_started');

  function refreshProfile() {
    return queryClient.invalidateQueries({ queryKey: ['users', 'me'] });
  }

  useEffect(() => {
    if (!returnedFromStripe || checkedOnReturn.current || !sessionUserId || !profileId) return;
    checkedOnReturn.current = true;
    runOnboarding(undefined)
      .then(async (result) => {
        setLastResult(result);
        await queryClient.invalidateQueries({ queryKey: ['users', 'me'] });
        if (result.charges_enabled) toast.success(t('account_ready'));
      })
      .catch((error) => toast.error(transactionError(error)))
      .finally(() => setChecking(false));
    // `checkedOnReturn` garantiza una sola comprobación aunque cambien las demás dependencias.
  }, [
    returnedFromStripe,
    sessionUserId,
    profileId,
    runOnboarding,
    queryClient,
    t,
    transactionError,
  ]);

  async function start() {
    if (!data?.user?.id) {
      toast.error(t('need_login'));
      return;
    }
    if (me.isLoading) {
      toast.error(t('checking_profile'));
      return;
    }
    const sellerId = me.data?.id;
    if (!sellerId) {
      toast.error(t('local_user_error'));
      return;
    }
    try {
      const result = await onboard.mutateAsync(country);
      setLastResult(result);
      await refreshProfile();
      if (result.onboarding_url) {
        // En la misma pestaña: una ventana nueva abierta tras esperar a la API la bloquea el navegador.
        window.location.assign(result.onboarding_url);
        return;
      }
      if (result.charges_enabled) {
        toast.success(t('account_ready'));
      }
    } catch (error) {
      toast.error(transactionError(error));
    }
  }

  return (
    <main className="container mx-auto max-w-2xl px-4 py-10">
      <header className="mb-8">
        <p className="text-sm font-medium uppercase text-accent">{t('eyebrow')}</p>
        <h1 className="display mt-1 text-5xl">{t('title')}</h1>
      </header>
      {returnedFromStripe && (
        <output className="mb-6 block rounded-lg border border-olive/40 bg-olive/10 p-4 text-sm">
          {checking ? t('checking_stripe') : t('complete_banner')}
        </output>
      )}
      {status === 'refresh' && (
        <div className="mb-6 rounded-lg border border-coral/40 bg-coral/10 p-4 text-sm">
          {t('refresh_banner')}
        </div>
      )}
      <section className="space-y-5 rounded-lg border border-border bg-bg-card p-6">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="mt-1 text-olive" />
          <div>
            <h2 className="font-semibold">{t('bank_title')}</h2>
            <p className="mt-1 text-sm text-text-secondary">{t('bank_desc')}</p>
          </div>
        </div>
        <div className="rounded-lg border border-border bg-bg-elevated p-5">
          <p className="text-sm text-text-secondary">{t('status_label')}</p>
          <p className="mt-1 font-semibold">
            {payouts === 'enabled'
              ? t('charges_enabled')
              : payouts === 'pending'
                ? t('charges_in_progress')
                : t('charges_pending')}
          </p>
          {mockedTransactions && <p className="mt-2 text-sm text-text-muted">{t('mock_notice')}</p>}
        </div>
        {/* Solo antes de crear la cuenta: Stripe no permite cambiar su país. */}
        {payouts === 'not_started' && (
          <div className="space-y-1.5">
            <Label htmlFor="seller_country">{t('country_label')}</Label>
            <select
              id="seller_country"
              value={country}
              onChange={(event) => setCountry(event.target.value as SellerCountry)}
              className="h-10 w-full rounded-md border border-border bg-bg-elevated px-3 text-sm"
            >
              {countries.map(({ code, name }) => (
                <option key={code} value={code}>
                  {name}
                </option>
              ))}
            </select>
            <p className="text-sm text-text-secondary">{t('country_hint')}</p>
          </div>
        )}
        {payouts === 'enabled' ? (
          <Button asChild>
            <Link href="/vender">{t('ready_cta')}</Link>
          </Button>
        ) : (
          <Button type="button" disabled={onboard.isPending} onClick={start}>
            {onboard.isPending ? <Loader2 className="animate-spin" /> : <ExternalLink />}
            {payouts === 'pending' ? t('cta_continue') : t('cta')}
          </Button>
        )}
      </section>
    </main>
  );
}
