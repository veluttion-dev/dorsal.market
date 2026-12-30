'use client';
import { BuyerDataCard } from '@/components/transaction/buyer-data-card';
import { ConfirmAction } from '@/components/transaction/confirm-action.client';
import { Countdown } from '@/components/transaction/countdown.client';
import { DeadlineNotice } from '@/components/transaction/deadline-notice';
import { DisputeThread } from '@/components/transaction/dispute-thread.client';
import { ReleasedMoment } from '@/components/transaction/released-moment';
import { SellerContactCard } from '@/components/transaction/seller-contact-card';
import { SellerProblemReport } from '@/components/transaction/seller-problem-report.client';
import { SellerProofCard } from '@/components/transaction/seller-proof-card';
import { TrackingCourse } from '@/components/transaction/tracking-course.client';
import { TrackingTimeline } from '@/components/transaction/tracking-timeline.client';
import { TransferActions } from '@/components/transaction/transfer-actions.client';
import { useBuyerTransaction } from '@/features/transactions/hooks/use-buyer-transaction';
import {
  useDisputeThread,
  usePostDisputeMessage,
  useUploadDisputeImage,
} from '@/features/transactions/hooks/use-dispute-thread';
import { useSellerTransaction } from '@/features/transactions/hooks/use-seller-transaction';
import { useTransactionError } from '@/features/transactions/hooks/use-transaction-error';
import { CounterpartReviews } from '@/features/users/components/counterpart-reviews';
import { ReviewPrompt } from '@/features/users/components/review-prompt.client';
import { useMe } from '@/features/users/hooks/use-me';
import { NotFoundError } from '@dorsal/api-client';
import { formatPrice } from '@dorsal/domain';
import type {
  BuyerTransactionDetail,
  SellerTransactionDetail,
  TransactionStatus,
} from '@dorsal/schemas';
import { ArrowLeft } from 'lucide-react';
import { useSession } from 'next-auth/react';
import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { use, useEffect } from 'react';
import { toast } from 'sonner';

const SELLER_PROBLEM_STATUSES: TransactionStatus[] = ['RELEASED_TO_SELLER', 'REFUNDED_TO_BUYER'];

// Estados en los que la operación puede tener (o haber tenido) una disputa. En
// `TRANSFER_SUBMITTED` aún no la hay: abrirla pasa la operación a `IN_DISPUTE`.
const DISPUTE_STATUSES: TransactionStatus[] = [
  'IN_DISPUTE',
  'REFUNDED_TO_BUYER',
  'RELEASED_TO_SELLER',
];

// Fuera del recorrido normal, las fechas no caben en los pasos y se listan aparte.
const HISTORY_STATUSES: TransactionStatus[] = ['IN_DISPUTE', 'REFUNDED_TO_BUYER', 'CANCELLED'];

// Ancla del hilo para los enlaces de «Mis disputas» y de las notificaciones.
const DISPUTE_ANCHOR = 'disputa';

function isSellerTransaction(
  tx: BuyerTransactionDetail | SellerTransactionDetail,
): tx is SellerTransactionDetail {
  return 'buyer_contact' in tx;
}

function Header({
  tx,
  role,
}: {
  tx: BuyerTransactionDetail | SellerTransactionDetail;
  role: 'buyer' | 'seller';
}) {
  const t = useTranslations('tracking');
  const steps = useTranslations(`next_step.${role}`);
  return (
    <header className="mb-8">
      <p className="text-sm font-medium uppercase text-accent">
        {role === 'buyer' ? t('role_buyer') : t('role_seller')}
      </p>
      <h1 className="display mt-1 text-5xl">{t('heading')}</h1>
      <p className="mt-2 text-text-secondary">{steps(tx.status)}</p>
    </header>
  );
}

/**
 * Hilo de la disputa para comprador y vendedor. Solo se consulta en los estados con disputa
 * posible; un 404 significa que la operación no la tiene y no se pinta nada.
 */
function TransactionDispute({
  transactionId,
  status,
  viewerId,
}: {
  transactionId: string;
  status: TransactionStatus;
  viewerId: string | undefined;
}) {
  const transactionError = useTransactionError();
  const t = useTranslations('dispute_thread');
  const isAdmin = Boolean(useSession().data?.user?.isAdmin);
  const thread = useDisputeThread(transactionId, { enabled: DISPUTE_STATUSES.includes(status) });
  const post = usePostDisputeMessage(transactionId);
  const upload = useUploadDisputeImage(transactionId);
  const loaded = Boolean(thread.data);

  // El hilo llega después del primer render: el navegador no puede saltar solo al ancla
  // de los enlaces de «Mis disputas» y de las notificaciones.
  useEffect(() => {
    if (!loaded || window.location.hash !== `#${DISPUTE_ANCHOR}`) return;
    document.getElementById(DISPUTE_ANCHOR)?.scrollIntoView({ behavior: 'smooth' });
  }, [loaded]);

  if (!DISPUTE_STATUSES.includes(status)) return null;
  if (thread.isError && thread.error instanceof NotFoundError) return null;

  if (thread.isError && !thread.data) {
    return (
      <div
        id={DISPUTE_ANCHOR}
        role="alert"
        className="rounded-lg border border-border bg-bg-card p-5 text-sm text-text-secondary"
      >
        {transactionError(thread.error)}
      </div>
    );
  }

  if (!thread.data) {
    // Una operación cerrada puede no haber tenido disputa: no se anuncia la carga.
    if (status !== 'IN_DISPUTE') return null;
    return (
      <div
        id={DISPUTE_ANCHOR}
        className="rounded-lg border border-border bg-bg-card p-5 text-sm text-text-secondary"
      >
        {t('loading')}
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {isAdmin ? (
        <Link
          href={`/admin/disputas/${thread.data.dispute_id}`}
          className="flex items-center justify-between gap-3 rounded-lg border-l-4 border-coral bg-coral/15 p-4 text-sm font-semibold ring-1 ring-coral/30 hover:bg-coral/25"
        >
          <span>{t('admin_manage_hint')}</span>
          <span aria-hidden="true">→</span>
        </Link>
      ) : null}
      <DisputeThread
        id={DISPUTE_ANCHOR}
        className="scroll-mt-24"
        thread={thread.data}
        title={t('view')}
        isPosting={post.isPending}
        {...(viewerId ? { viewerId } : {})}
        onPost={async (input) => {
          await post.mutateAsync(input);
          toast.success(t('sent_toast'));
        }}
        onUploadImage={(file) => upload.mutateAsync(file)}
      />
    </div>
  );
}

export default function TransactionTrackingPage({
  params,
}: {
  params: Promise<{ transactionId: string }>;
}) {
  const t = useTranslations('tracking');
  const course = useTranslations('course');
  const { transactionId } = use(params);
  const me = useMe();
  const buyer = useBuyerTransaction(transactionId);
  const seller = useSellerTransaction(transactionId);
  // Id local (`/me`), el que usan las operaciones y los mensajes; no el `sub` de la sesión.
  const userId = me.data?.id;
  const buyerTx = buyer.data ?? null;
  const sellerTx =
    seller.data && (!userId || seller.data.buyer_contact.buyer_id !== userId) ? seller.data : null;
  const tx = sellerTx ?? buyerTx ?? seller.data;
  const role = sellerTx ? 'seller' : 'buyer';
  const buyerLoading = buyer.isLoading || buyer.isPending;
  const sellerLoading = seller.isLoading || seller.isPending;
  const bothFinished = !buyerLoading && !sellerLoading;

  if (!tx && bothFinished && buyer.isError && seller.isError) {
    return (
      <main className="container mx-auto max-w-4xl px-4 py-10">
        <div
          role="alert"
          className="rounded-lg border border-border bg-bg-card p-6 text-text-secondary"
        >
          {t('load_error')}
        </div>
      </main>
    );
  }

  if (!tx) {
    return (
      <main className="container mx-auto max-w-4xl px-4 py-10">
        <div className="rounded-lg border border-border bg-bg-card p-6 text-text-secondary">
          {t('loading')}
        </div>
      </main>
    );
  }

  // Plazo que corre ahora, si lo hay: el del vendedor o el del comprador.
  const deadline =
    tx.status === 'PAYMENT_RECEIVED' || tx.status === 'TRANSFER_IN_PROGRESS'
      ? tx.seller_deadline_at
      : tx.status === 'TRANSFER_SUBMITTED'
        ? tx.buyer_deadline_at
        : null;

  return (
    <main className="container mx-auto max-w-5xl px-4 py-10">
      <Link
        href="/perfil/historial"
        className="mb-6 inline-flex items-center gap-1 text-sm text-text-secondary hover:text-text-primary"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        {t('back')}
      </Link>
      <Header tx={tx} role={role} />
      <div className="grid items-start gap-8 lg:grid-cols-[280px_1fr]">
        <aside className="lg:sticky lg:top-24">
          <div className="flex items-center justify-between gap-4 rounded-lg border-l-[14px] border-coral bg-paper px-4 py-3 text-ink lg:flex-col lg:items-start lg:gap-2">
            <div className="min-w-0">
              <p className="font-bold">{tx.order_summary.race_name ?? t('unknown_race')}</p>
              <p className="font-mono text-sm">{formatPrice(tx.order_summary.amount_eur)}</p>
            </div>
            {tx.order_summary.bib_number ? (
              <p className="display break-all text-5xl">{tx.order_summary.bib_number}</p>
            ) : null}
          </div>
        </aside>

        <div className="min-w-0 space-y-8">
          <TrackingCourse status={tx.status} events={tx.timeline}>
            {tx.status === 'RELEASED_TO_SELLER' && <ReleasedMoment role={role} />}
            {deadline ? (
              <>
                <Countdown until={deadline} />
                <DeadlineNotice
                  role={role}
                  status={tx.status}
                  sellerDeadline={tx.seller_deadline_at}
                  buyerDeadline={tx.buyer_deadline_at}
                />
              </>
            ) : (
              <p>{course(`message.${tx.status}.${role}`)}</p>
            )}
            <SellerProofCard proofUrl={tx.transfer_proof_url} />
            {role === 'buyer' && (
              <>
                {/* Confirmar o abrir disputa solo es posible con la prueba enviada; en el resto
                    de estados la tarjeta quedaría vacía. Con disputa, la sustituye el hilo. */}
                {tx.status === 'TRANSFER_SUBMITTED' && (
                  <ConfirmAction transactionId={tx.transaction_id} status={tx.status} />
                )}
                <ReviewPrompt
                  transactionId={tx.transaction_id}
                  status={tx.status}
                  counterpartName={'seller_contact' in tx ? tx.seller_contact.full_name : null}
                />
              </>
            )}
            {role === 'seller' && isSellerTransaction(tx) && (
              <>
                <TransferActions transactionId={tx.transaction_id} status={tx.status} />
                <ReviewPrompt
                  transactionId={tx.transaction_id}
                  status={tx.status}
                  counterpartName={tx.buyer_contact.full_name}
                />
              </>
            )}
          </TrackingCourse>

          {role === 'buyer' && 'seller_contact' in tx && (
            <CounterpartReviews
              userId={tx.seller_contact.seller_id}
              name={tx.seller_contact.full_name}
            />
          )}
          {role === 'seller' && isSellerTransaction(tx) && (
            <CounterpartReviews
              userId={tx.buyer_contact.buyer_id}
              name={tx.buyer_contact.full_name}
            />
          )}

          {role === 'buyer' && 'seller_contact' in tx && (
            <SellerContactCard contact={tx.seller_contact} />
          )}
          {role === 'seller' && isSellerTransaction(tx) && tx.buyer_profile && (
            <BuyerDataCard contact={tx.buyer_contact} profile={tx.buyer_profile} />
          )}
          <TransactionDispute
            transactionId={tx.transaction_id}
            status={tx.status}
            viewerId={userId}
          />
          {role === 'seller' && SELLER_PROBLEM_STATUSES.includes(tx.status) && (
            <SellerProblemReport transactionId={tx.transaction_id} />
          )}
          {/* En el recorrido normal las fechas ya van en cada paso. */}
          {HISTORY_STATUSES.includes(tx.status) && (
            <section>
              <h2 className="mb-3 text-sm font-semibold text-text-secondary">{t('history')}</h2>
              <TrackingTimeline events={tx.timeline} />
            </section>
          )}
        </div>
      </div>
    </main>
  );
}
