'use client';
import { IncludedItemsList } from '@/components/dorsal/included-items-list';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { distanceLabel } from '@/features/dorsals/lib/distances';
import { BuyerDataNotice } from '@/features/transactions/components/buyer-data-notice.client';
import { useExpireReservation } from '@/features/transactions/hooks/use-expire-reservation';
import { useReserveListing } from '@/features/transactions/hooks/use-reserve-listing';
import { useTransactionError } from '@/features/transactions/hooks/use-transaction-error';
import { useUpdateCheckoutRunnerData } from '@/features/transactions/hooks/use-update-checkout-runner-data';
import { isDorsalUnavailableError } from '@/features/transactions/lib/errors';
import {
  browserPrefersDark,
  getStripe,
  stripeAppearance,
} from '@/features/transactions/lib/stripe';
import { useMe } from '@/features/users/hooks/use-me';
import { canBuyWithProfile } from '@/features/users/lib/profile-completion';
import { isSessionAuthError } from '@/features/users/lib/session-errors';
import { formatRaceDate } from '@/i18n/format-date';
import { useValidationMessage } from '@/lib/use-validation-message';
import { formatPrice } from '@dorsal/domain';
import {
  type DorsalDetail,
  PHONE_NUMBER_MESSAGE,
  PHONE_NUMBER_REGEX,
  type RunnerDataInput,
  ShirtSize,
} from '@dorsal/schemas';
import { Elements, PaymentElement, useElements, useStripe } from '@stripe/react-stripe-js';
import { CreditCard, Loader2 } from 'lucide-react';
import { signOut, useSession } from 'next-auth/react';
import { useLocale, useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { toast } from 'sonner';

const CHECKOUT_RUNNER_DATA_STORAGE_PREFIX = 'dorsal.market.checkout-runner-data.v1';
const CHECKOUT_RESERVATION_STORAGE_PREFIX = 'dorsal.market.checkout-reservation.v1';

type CheckoutRunnerDataState = {
  estimated_time: string;
  t_shirt_size: string;
  emergency_contact: string;
};

type CheckoutReservationState = {
  transactionId: string;
  clientSecret: string;
  reservationExpiresAt: string;
};

// Mientras el dorsal está reservado, el catálogo responde 404 incluso a quien lo reservó.
type StoredReservation = CheckoutReservationState & { dorsal?: DorsalDetail };

function getCheckoutRunnerDataStorageKey(dorsalId: string) {
  return `${CHECKOUT_RUNNER_DATA_STORAGE_PREFIX}.${dorsalId}`;
}

function getCheckoutReservationStorageKey(dorsalId: string) {
  return `${CHECKOUT_RESERVATION_STORAGE_PREFIX}.${dorsalId}`;
}

function loadCheckoutRunnerData(dorsalId: string): CheckoutRunnerDataState | null {
  if (typeof window === 'undefined') return null;
  const key = getCheckoutRunnerDataStorageKey(dorsalId);
  try {
    const raw = window.sessionStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<CheckoutRunnerDataState>;
    return {
      estimated_time: typeof parsed.estimated_time === 'string' ? parsed.estimated_time : '',
      t_shirt_size: typeof parsed.t_shirt_size === 'string' ? parsed.t_shirt_size : '',
      emergency_contact:
        typeof parsed.emergency_contact === 'string' ? parsed.emergency_contact : '',
    };
  } catch {
    window.sessionStorage.removeItem(key);
    return null;
  }
}

function saveCheckoutRunnerData(dorsalId: string, value: CheckoutRunnerDataState) {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(getCheckoutRunnerDataStorageKey(dorsalId), JSON.stringify(value));
  } catch {
    // Storage can fail in restricted browser modes; the checkout should still work.
  }
}

function clearCheckoutRunnerData(dorsalId: string) {
  if (typeof window === 'undefined') return;
  window.sessionStorage.removeItem(getCheckoutRunnerDataStorageKey(dorsalId));
}

function normalizeUtcDateTime(value: string) {
  return /(?:Z|[+-]\d{2}:\d{2})$/i.test(value) ? value : `${value}Z`;
}

function loadCheckoutReservation(dorsalId: string): CheckoutReservationState | null {
  if (typeof window === 'undefined') return null;
  const key = getCheckoutReservationStorageKey(dorsalId);
  try {
    const raw = window.sessionStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<CheckoutReservationState>;
    if (
      typeof parsed.transactionId !== 'string' ||
      typeof parsed.clientSecret !== 'string' ||
      typeof parsed.reservationExpiresAt !== 'string'
    ) {
      window.sessionStorage.removeItem(key);
      return null;
    }
    return {
      transactionId: parsed.transactionId,
      clientSecret: parsed.clientSecret,
      reservationExpiresAt: normalizeUtcDateTime(parsed.reservationExpiresAt),
    };
  } catch {
    window.sessionStorage.removeItem(key);
    return null;
  }
}

/** Copia del dorsal de una reserva todavía viva en esta pestaña; `null` si no la hay. */
export function loadReservedDorsal(dorsalId: string): DorsalDetail | null {
  const reservation = loadCheckoutReservation(dorsalId);
  if (!reservation || getReservationRemainingMs(reservation) <= 0) return null;
  const raw = window.sessionStorage.getItem(getCheckoutReservationStorageKey(dorsalId));
  return raw ? ((JSON.parse(raw) as StoredReservation).dorsal ?? null) : null;
}

function saveCheckoutReservation(dorsalId: string, value: StoredReservation) {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(
      getCheckoutReservationStorageKey(dorsalId),
      JSON.stringify(value),
    );
  } catch {
    // Storage can fail in restricted browser modes; the countdown still runs in memory.
  }
}

function clearCheckoutReservation(dorsalId: string) {
  if (typeof window === 'undefined') return;
  window.sessionStorage.removeItem(getCheckoutReservationStorageKey(dorsalId));
}

function getReservationRemainingMs(reservation: CheckoutReservationState | null) {
  if (!reservation) return 0;
  return Math.max(0, new Date(reservation.reservationExpiresAt).getTime() - Date.now());
}

function formatCountdown(ms: number) {
  const totalSeconds = Math.max(0, Math.ceil(ms / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

function DetailItem({ label, value }: { label: string; value: string | null | undefined }) {
  return (
    <div className="flex justify-between gap-4 border-b-2 border-dashed border-border py-2">
      <dt className="text-sm text-text-secondary">{label}</dt>
      <dd className="text-right font-mono text-sm text-text-primary">{value || '-'}</dd>
    </div>
  );
}

function StripePaymentForm({
  transactionId,
  onBeforePayment,
  onPaymentComplete,
}: {
  transactionId: string;
  onBeforePayment: () => Promise<boolean>;
  onPaymentComplete: () => void;
}) {
  const t = useTranslations('checkout');
  const stripe = useStripe();
  const elements = useElements();
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);

  async function submitPayment() {
    if (!stripe || !elements) return;
    setSubmitting(true);
    const canContinue = await onBeforePayment();
    if (!canContinue) {
      setSubmitting(false);
      return;
    }
    const result = await stripe.confirmPayment({
      elements,
      confirmParams: {
        return_url: `${window.location.origin}/compra/confirmada?tx=${transactionId}`,
      },
      redirect: 'if_required',
    });
    setSubmitting(false);
    if (result.error) {
      toast.error(result.error.message ?? t('payment_failed'));
      return;
    }
    onPaymentComplete();
    router.push(`/compra/confirmada?tx=${transactionId}`);
  }

  return (
    <div className="space-y-4">
      <PaymentElement />
      <Button type="button" className="w-full" disabled={submitting} onClick={submitPayment}>
        {submitting ? <Loader2 className="animate-spin" /> : <CreditCard />}
        {t('pay')}
      </Button>
    </div>
  );
}

export function CheckoutForm({
  dorsal,
}: {
  dorsal: DorsalDetail;
}) {
  const transactionError = useTransactionError();
  const t = useTranslations('checkout');
  const locale = useLocale();
  const tDistance = useTranslations('distance');
  const validation = useValidationMessage();
  const router = useRouter();
  const { data, status: sessionStatus } = useSession();
  const me = useMe();
  const reserve = useReserveListing();
  const expireReservation = useExpireReservation();
  const updateCheckoutRunnerData = useUpdateCheckoutRunnerData();
  const stripePromise = useMemo(() => getStripe(), []);
  const dorsalId = dorsal.id;
  const purchaseRequirements = dorsal.purchase_requirements;
  const [activeReservation, setActiveReservation] = useState<CheckoutReservationState | null>(() =>
    loadCheckoutReservation(dorsalId),
  );
  // Con las compras simuladas (MSW) el secreto es falso y Stripe Elements rompería la página.
  const mockedPayment =
    process.env.NODE_ENV !== 'production' &&
    Boolean(activeReservation?.clientSecret.endsWith('_secret_mock'));
  const stripeConfigured =
    Boolean(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY) && !mockedPayment;
  const [reservationRemainingMs, setReservationRemainingMs] = useState(() =>
    getReservationRemainingMs(activeReservation),
  );
  const restoredRunnerDataRef = useRef<CheckoutRunnerDataState | null>(null);
  const [runnerData, setRunnerData] = useState<CheckoutRunnerDataState>(() => {
    const restored = loadCheckoutRunnerData(dorsalId);
    restoredRunnerDataRef.current = restored;
    return (
      restored ?? {
        estimated_time: '',
        t_shirt_size: '',
        emergency_contact: '',
      }
    );
  });
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const emergencyContactEdited = useRef(Boolean(restoredRunnerDataRef.current));
  const expiringReservationRef = useRef<string | null>(null);
  const autoReserveStartedRef = useRef(false);
  const activeReservationRef = useRef<CheckoutReservationState | null>(activeReservation);
  const expireReservationMutateRef = useRef(expireReservation.mutateAsync);
  const checkoutCompletedRef = useRef(false);
  const mountedRef = useRef(false);
  const transactionId = activeReservation?.transactionId ?? null;

  useEffect(() => {
    activeReservationRef.current = activeReservation;
  }, [activeReservation]);

  useEffect(() => {
    expireReservationMutateRef.current = expireReservation.mutateAsync;
  }, [expireReservation.mutateAsync]);

  useEffect(() => {
    if (
      !emergencyContactEdited.current &&
      !runnerData.emergency_contact &&
      me.data?.emergency_contact
    ) {
      setRunnerData((current) => ({
        ...current,
        emergency_contact: me.data?.emergency_contact ?? '',
      }));
    }
  }, [me.data?.emergency_contact, runnerData.emergency_contact]);

  useEffect(() => {
    saveCheckoutRunnerData(dorsalId, runnerData);
  }, [dorsalId, runnerData]);

  useEffect(() => {
    if (!activeReservation) return;
    expiringReservationRef.current = null;

    const finishReservation = async () => {
      if (expiringReservationRef.current === activeReservation.transactionId) return;
      expiringReservationRef.current = activeReservation.transactionId;
      try {
        await expireReservation.mutateAsync(activeReservation.transactionId);
      } finally {
        clearCheckoutReservation(dorsalId);
        setActiveReservation(null);
        router.push('/dorsales');
      }
    };

    const tick = () => {
      const remaining = getReservationRemainingMs(activeReservation);
      setReservationRemainingMs(remaining);
      if (remaining <= 0) void finishReservation();
    };

    tick();
    const intervalId = window.setInterval(tick, 1000);
    return () => window.clearInterval(intervalId);
  }, [activeReservation, dorsalId, expireReservation.mutateAsync, router.push]);

  const createReservation = useCallback(async () => {
    if (sessionStatus === 'loading') {
      return false;
    }
    if (!data?.user?.id) {
      toast.error(t('need_login'));
      router.push(`/login?callbackUrl=${encodeURIComponent(`/compra/checkout/${dorsalId}`)}`);
      return false;
    }
    if (me.isLoading) {
      return false;
    }
    if (isSessionAuthError(me.error)) {
      toast.error(t('session_expired'));
      await signOut({
        callbackUrl: `/login?callbackUrl=${encodeURIComponent(`/compra/checkout/${dorsalId}`)}`,
      });
      return false;
    }
    if (me.isError) {
      toast.error(t('profile_check_failed'));
      return false;
    }
    const buyerId = me.data?.id;
    if (!buyerId) {
      toast.error(t('no_local_user'));
      return false;
    }
    if (!canBuyWithProfile(me.data)) {
      toast.error(t('complete_identity'));
      router.push(
        `/perfil/completar?callbackUrl=${encodeURIComponent(`/compra/checkout/${dorsalId}`)}`,
      );
      return false;
    }

    try {
      const result = await reserve.mutateAsync({ dorsalId });
      const reservation = {
        transactionId: result.transaction_id,
        clientSecret: result.payment_client_secret,
        reservationExpiresAt: result.reservation_expires_at,
      };
      checkoutCompletedRef.current = false;
      saveCheckoutReservation(dorsalId, { ...reservation, dorsal });
      setActiveReservation(reservation);
      return true;
    } catch (error) {
      if (isDorsalUnavailableError(error)) {
        toast.error(t('already_reserved'));
        router.push('/dorsales');
        return false;
      }
      toast.error(transactionError(error));
      return false;
    }
  }, [
    data?.user?.id,
    dorsal,
    dorsalId,
    me.data,
    me.error,
    me.isError,
    me.isLoading,
    reserve.mutateAsync,
    router.push,
    sessionStatus,
    t,
    transactionError,
  ]);

  useEffect(() => {
    if (activeReservation || reserve.isPending || autoReserveStartedRef.current) return;
    if (sessionStatus === 'loading' || me.isLoading) return;

    autoReserveStartedRef.current = true;
    void createReservation().then((created) => {
      if (!created) autoReserveStartedRef.current = false;
    });
  }, [activeReservation, createReservation, me.isLoading, reserve.isPending, sessionStatus]);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      const reservation = activeReservationRef.current;
      if (!reservation || checkoutCompletedRef.current) return;
      if (expiringReservationRef.current === reservation.transactionId) return;

      queueMicrotask(() => {
        if (mountedRef.current) return;
        expiringReservationRef.current = reservation.transactionId;
        clearCheckoutReservation(dorsalId);
        void Promise.resolve(expireReservationMutateRef.current(reservation.transactionId)).catch(
          () => undefined,
        );
      });
    };
  }, [dorsalId]);

  function buildCheckoutRunnerData() {
    const errors: Record<string, string> = {};

    if (
      purchaseRequirements.requires_estimated_time &&
      !/^\d{2}:\d{2}:\d{2}$/.test(runnerData.estimated_time.trim())
    ) {
      errors.estimated_time = t('time_format');
    }
    if (purchaseRequirements.requires_shirt_size && !runnerData.t_shirt_size) {
      errors.t_shirt_size = t('pick_size');
    }
    if (purchaseRequirements.requires_emergency_contact) {
      const emergencyContact = runnerData.emergency_contact.trim();
      if (!emergencyContact) {
        errors.emergency_contact = t('need_emergency');
      } else if (!PHONE_NUMBER_REGEX.test(emergencyContact)) {
        errors.emergency_contact = validation(PHONE_NUMBER_MESSAGE);
      }
    }
    setFieldErrors(errors);
    if (Object.keys(errors).length) return null;

    const checkoutRunnerData: RunnerDataInput = {};
    if (purchaseRequirements.requires_estimated_time) {
      checkoutRunnerData.estimated_time = runnerData.estimated_time.trim();
    }
    if (purchaseRequirements.requires_shirt_size) {
      checkoutRunnerData.t_shirt_size = runnerData.t_shirt_size as RunnerDataInput['t_shirt_size'];
    }
    if (purchaseRequirements.requires_emergency_contact) {
      checkoutRunnerData.emergency_contact = runnerData.emergency_contact.trim();
    }
    return checkoutRunnerData;
  }

  async function saveRunnerDataBeforePayment() {
    if (!transactionId) {
      toast.error(t('not_ready'));
      return false;
    }
    const checkoutRunnerData = buildCheckoutRunnerData();
    if (!checkoutRunnerData) return false;
    const mustSaveRunnerData =
      purchaseRequirements.requires_estimated_time ||
      purchaseRequirements.requires_shirt_size ||
      purchaseRequirements.requires_emergency_contact ||
      Boolean(purchaseRequirements.fixed_shirt_size);
    if (!mustSaveRunnerData) return true;
    try {
      await updateCheckoutRunnerData.mutateAsync({
        transactionId,
        runnerData: checkoutRunnerData,
      });
      clearCheckoutRunnerData(dorsalId);
      return true;
    } catch (error) {
      toast.error(transactionError(error));
      return false;
    }
  }

  async function submitSimulatedPayment() {
    const canContinue = await saveRunnerDataBeforePayment();
    if (!canContinue || !transactionId) return;
    checkoutCompletedRef.current = true;
    clearCheckoutReservation(dorsalId);
    router.push(`/compra/confirmada?tx=${transactionId}`);
  }

  return (
    <div className="space-y-5">
      {activeReservation && (
        <section className="flex items-center justify-between gap-4 rounded-lg bg-led-bg p-5 text-paper">
          <div>
            <h2 className="font-semibold">{t('active_reservation')}</h2>
            <p className="mt-1 text-sm opacity-80">{t('pay_before_zero')}</p>
          </div>
          <p className="shrink-0 font-led text-4xl font-black text-led">
            {formatCountdown(reservationRemainingMs)}
          </p>
        </section>
      )}

      <div className="rounded-lg border border-border bg-bg-card p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-sm text-text-secondary">{t('buying')}</p>
            <h2 className="display mt-1 text-3xl">{dorsal.race_name}</h2>
          </div>
          <p className="display text-5xl">{formatPrice(dorsal.price_amount)}</p>
        </div>

        <dl className="mt-4 border-t-2 border-dashed border-border">
          <DetailItem label={t('date')} value={formatRaceDate(dorsal.race_date, locale)} />
          <DetailItem label={t('location')} value={dorsal.location} />
          <DetailItem label={t('distance')} value={distanceLabel(dorsal.distance, tDistance)} />
          <DetailItem label={t('bib_number')} value={dorsal.bib_number} />
          <DetailItem label={t('corral')} value={dorsal.start_corral} />
        </dl>

        <div className="mt-5 grid gap-5 border-t border-border pt-5 sm:grid-cols-2">
          <section>
            <h3 className="mb-3 text-sm font-semibold text-text-secondary">{t('includes')}</h3>
            <IncludedItemsList items={dorsal.included_items} />
          </section>
          <section className="space-y-4">
            {(dorsal.contact_phone || dorsal.contact_email) && (
              <div>
                <h3 className="mb-2 text-sm font-semibold text-text-secondary">
                  {t('seller_contact')}
                </h3>
                <div className="space-y-1 text-sm">
                  {dorsal.contact_phone && <p>{dorsal.contact_phone}</p>}
                  {dorsal.contact_email && <p>{dorsal.contact_email}</p>}
                </div>
              </div>
            )}
          </section>
        </div>

        {dorsal.sale_reason && (
          <section className="mt-5 border-t border-border pt-5">
            <h3 className="mb-2 text-sm font-semibold text-text-secondary">{t('sale_reason')}</h3>
            <p className="text-sm">{dorsal.sale_reason}</p>
          </section>
        )}
      </div>

      <BuyerDataNotice
        isAuthenticated={Boolean(data?.user?.id)}
        isLoading={me.isLoading}
        profile={me.data}
      />

      {(purchaseRequirements.requires_estimated_time ||
        purchaseRequirements.requires_shirt_size ||
        purchaseRequirements.requires_emergency_contact ||
        purchaseRequirements.fixed_shirt_size) && (
        <section className="space-y-4 rounded-lg border border-border bg-bg-card p-5">
          <div>
            <h2 className="font-semibold">{t('missing_title')}</h2>
            <p className="mt-1 text-sm text-text-muted">{t('missing_note')}</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {purchaseRequirements.requires_estimated_time && (
              <div className="space-y-1.5">
                <Label htmlFor="checkout-estimated-time">{t('estimated_time')}</Label>
                <Input
                  id="checkout-estimated-time"
                  aria-label={t('estimated_time')}
                  placeholder="HH:MM:SS"
                  value={runnerData.estimated_time}
                  onChange={(event) =>
                    setRunnerData((current) => ({
                      ...current,
                      estimated_time: event.target.value,
                    }))
                  }
                />
                {fieldErrors.estimated_time && (
                  <p className="text-sm text-red-500 dark:text-red-400">
                    {fieldErrors.estimated_time}
                  </p>
                )}
              </div>
            )}
            {purchaseRequirements.requires_shirt_size && (
              <div className="space-y-1.5">
                <Label htmlFor="checkout-shirt-size">{t('shirt_size')}</Label>
                <select
                  id="checkout-shirt-size"
                  aria-label={t('shirt_size')}
                  className="w-full rounded-md border border-border bg-bg-elevated px-3 py-2 text-sm"
                  value={runnerData.t_shirt_size}
                  onChange={(event) =>
                    setRunnerData((current) => ({
                      ...current,
                      t_shirt_size: event.target.value,
                    }))
                  }
                >
                  <option value="">{t('select')}</option>
                  {ShirtSize.options.map((size) => (
                    <option key={size} value={size}>
                      {size}
                    </option>
                  ))}
                </select>
                {fieldErrors.t_shirt_size && (
                  <p className="text-sm text-red-500 dark:text-red-400">
                    {fieldErrors.t_shirt_size}
                  </p>
                )}
              </div>
            )}
            {purchaseRequirements.fixed_shirt_size && (
              <div className="space-y-1">
                <p className="text-sm font-medium">{t('included_shirt')}</p>
                <p className="text-sm text-text-secondary">
                  {purchaseRequirements.fixed_shirt_size}
                </p>
              </div>
            )}
            {purchaseRequirements.requires_emergency_contact && (
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="checkout-emergency-contact">{t('emergency_contact')}</Label>
                <Input
                  id="checkout-emergency-contact"
                  aria-label={t('emergency_contact')}
                  type="tel"
                  inputMode="tel"
                  placeholder="+34 600 123 456"
                  value={runnerData.emergency_contact}
                  onChange={(event) => {
                    emergencyContactEdited.current = true;
                    setRunnerData((current) => ({
                      ...current,
                      emergency_contact: event.target.value,
                    }));
                  }}
                />
                {fieldErrors.emergency_contact && (
                  <p className="text-sm text-red-500 dark:text-red-400">
                    {fieldErrors.emergency_contact}
                  </p>
                )}
              </div>
            )}
          </div>
        </section>
      )}

      {!(
        purchaseRequirements.requires_estimated_time ||
        purchaseRequirements.requires_shirt_size ||
        purchaseRequirements.requires_emergency_contact ||
        purchaseRequirements.fixed_shirt_size
      ) && (
        <section className="rounded-lg border border-border bg-bg-card p-5">
          <h2 className="font-semibold">{t('missing_title')}</h2>
          <p className="mt-1 text-sm text-text-secondary">{t('nothing_missing')}</p>
        </section>
      )}

      <section className="rounded-lg border border-border bg-bg-card p-5">
        <h2 className="font-semibold">{t('secure_payment')}</h2>
        {stripeConfigured ? (
          <p className="mt-1 text-sm text-text-secondary">{t('stripe_hint')}</p>
        ) : (
          <p className="mt-1 text-sm text-text-secondary">{t('stripe_missing')}</p>
        )}
      </section>

      {!activeReservation ? (
        <Button
          type="button"
          className="w-full"
          disabled={reserve.isPending || me.isLoading}
          onClick={createReservation}
        >
          {reserve.isPending || me.isLoading ? (
            <>
              <Loader2 className="animate-spin" />
              {t('preparing_reservation')}
            </>
          ) : (
            <>
              <CreditCard />
              {t('retry_reservation')}
            </>
          )}
        </Button>
      ) : !stripeConfigured ? (
        <Button
          type="button"
          className="w-full"
          disabled={updateCheckoutRunnerData.isPending}
          onClick={submitSimulatedPayment}
        >
          {updateCheckoutRunnerData.isPending ? (
            <Loader2 className="animate-spin" />
          ) : (
            <CreditCard />
          )}
          {t('simulate')}
        </Button>
      ) : (
        <Elements
          stripe={stripePromise}
          options={{
            clientSecret: activeReservation.clientSecret,
            appearance: stripeAppearance(browserPrefersDark()),
          }}
        >
          <StripePaymentForm
            transactionId={activeReservation.transactionId}
            onBeforePayment={saveRunnerDataBeforePayment}
            onPaymentComplete={() => {
              checkoutCompletedRef.current = true;
              clearCheckoutReservation(dorsalId);
            }}
          />
        </Elements>
      )}
    </div>
  );
}
