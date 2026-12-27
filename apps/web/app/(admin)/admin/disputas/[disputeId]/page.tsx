'use client';
import { CharCounter } from '@/components/form/char-counter';
import { DisputeThread } from '@/components/transaction/dispute-thread.client';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { DisputeAssignment } from '@/features/transactions/components/dispute-assignment.client';
import {
  useAdminDispute,
  usePostAdminDisputeMessage,
  useResolveDispute,
  useUploadAdminDisputeImage,
} from '@/features/transactions/hooks/use-admin-disputes';
import { useTransactionError } from '@/features/transactions/hooks/use-transaction-error';
import { formatEventDate } from '@/features/transactions/lib/labels';
import { useMe } from '@/features/users/hooks/use-me';
import { NotFoundError } from '@dorsal/api-client';
import { formatPrice } from '@dorsal/domain';
import {
  DISPUTE_RESOLUTION_NOTES_MAX,
  DISPUTE_RESOLUTION_NOTES_MIN,
  type DisputeResolution,
  type DisputeStatus,
  type DisputeThreadTransaction,
} from '@dorsal/schemas';
import { ArrowLeft, FileCheck2 } from 'lucide-react';
import { useSession } from 'next-auth/react';
import { useLocale, useTranslations } from 'next-intl';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { type ReactNode, use, useId, useState } from 'react';
import { toast } from 'sonner';

const RESOLVABLE_STATUSES: DisputeStatus[] = ['open', 'admin_reviewing'];

const IMAGE_EXTENSION = /\.(png|jpe?g|webp|gif|avif)$/i;

function isImageUrl(url: string) {
  try {
    return IMAGE_EXTENSION.test(new URL(url, 'http://localhost').pathname);
  } catch {
    return false;
  }
}

function SummaryRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-wrap justify-between gap-2 py-2.5 text-sm">
      <dt className="text-text-secondary">{label}</dt>
      <dd className="text-right font-mono">{children}</dd>
    </div>
  );
}

function TransactionSummary({ tx }: { tx: DisputeThreadTransaction }) {
  const t = useTranslations('admin');
  const statusNames = useTranslations('status_label');
  const locale = useLocale();
  return (
    <section
      aria-labelledby="admin-dispute-summary"
      className="rounded-lg border border-border bg-bg-card p-5"
    >
      <h2 id="admin-dispute-summary" className="font-semibold">
        {t('summary_title')}
      </h2>
      <dl className="mt-3 divide-y-2 divide-dashed divide-border">
        <SummaryRow label={t('race')}>{tx.race_name ?? t('unnamed')}</SummaryRow>
        <SummaryRow label={t('bib')}>{tx.bib_number ?? '—'}</SummaryRow>
        <SummaryRow label={t('amount')}>{formatPrice(Number(tx.amount_eur))}</SummaryRow>
        <SummaryRow label={t('status')}>{statusNames(tx.status)}</SummaryRow>
        <SummaryRow label={t('buyer')}>{tx.buyer_name ?? tx.buyer_id}</SummaryRow>
        <SummaryRow label={t('seller')}>{tx.seller_name ?? tx.seller_id}</SummaryRow>
        {tx.disputed_at ? (
          <SummaryRow label={t('disputed')}>
            <time dateTime={tx.disputed_at}>{formatEventDate(tx.disputed_at, locale)}</time>
          </SummaryRow>
        ) : null}
        <SummaryRow label={t('transaction')}>
          <span className="font-mono text-xs">{tx.transaction_id}</span>
        </SummaryRow>
      </dl>
    </section>
  );
}

function SellerProof({ proofUrl }: { proofUrl: string | null }) {
  const t = useTranslations('admin');
  return (
    <section
      aria-labelledby="admin-dispute-proof"
      className="space-y-3 rounded-lg border border-border bg-bg-card p-5"
    >
      <div className="flex items-start gap-3">
        <FileCheck2 className="mt-0.5 h-5 w-5 shrink-0 text-olive" aria-hidden="true" />
        <h2 id="admin-dispute-proof" className="font-semibold">
          {t('proof_title')}
        </h2>
      </div>
      {proofUrl ? (
        <>
          {isImageUrl(proofUrl) ? (
            <a href={proofUrl} target="_blank" rel="noreferrer" className="block">
              <img
                src={proofUrl}
                alt={t('proof_alt')}
                className="max-h-96 w-auto rounded-md border border-border object-contain"
              />
            </a>
          ) : null}
          <Button asChild variant="outline">
            <a href={proofUrl} target="_blank" rel="noreferrer">
              {t('proof_open')}
            </a>
          </Button>
        </>
      ) : (
        <p className="text-sm text-text-secondary">{t('proof_none')}</p>
      )}
    </section>
  );
}

function ResolvePanel({ disputeId }: { disputeId: string }) {
  const transactionError = useTransactionError();
  const t = useTranslations('admin');
  const fieldId = useId();
  const resolve = useResolveDispute(disputeId);
  const [resolution, setResolution] = useState<DisputeResolution | null>(null);
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const length = notes.trim().length;
  const notesValid =
    length >= DISPUTE_RESOLUTION_NOTES_MIN && length <= DISPUTE_RESOLUTION_NOTES_MAX;
  const counterId = `${fieldId}-counter`;
  const hintId = `${fieldId}-hint`;
  const errorId = `${fieldId}-error`;

  function open(next: DisputeResolution) {
    setError('');
    setResolution(next);
  }

  function close(nextOpen: boolean) {
    if (nextOpen || resolve.isPending) return;
    setResolution(null);
    setError('');
  }

  async function confirm() {
    if (!resolution || !notesValid || resolve.isPending) return;
    setError('');
    try {
      await resolve.mutateAsync({ resolution, notes: notes.trim() });
    } catch (resolveError) {
      setError(transactionError(resolveError));
      return;
    }
    toast.success(t(`${resolution}_success`));
    setResolution(null);
    setNotes('');
  }

  function hint() {
    if (length < DISPUTE_RESOLUTION_NOTES_MIN) {
      return t('notes_min', { min: DISPUTE_RESOLUTION_NOTES_MIN });
    }
    if (length > DISPUTE_RESOLUTION_NOTES_MAX) {
      return t('notes_max', { max: DISPUTE_RESOLUTION_NOTES_MAX });
    }
    return null;
  }

  const notesHint = hint();
  const describedBy = [counterId, notesHint ? hintId : null, error ? errorId : null]
    .filter(Boolean)
    .join(' ');

  return (
    <section
      aria-labelledby="admin-dispute-resolve"
      className="space-y-3 rounded-lg border border-border bg-bg-card p-5"
    >
      <h2 id="admin-dispute-resolve" className="font-semibold">
        {t('resolve_title')}
      </h2>
      <p className="text-sm text-text-secondary">{t('resolve_body')}</p>
      <div className="flex flex-wrap gap-3">
        <Button type="button" variant="outline" onClick={() => open('buyer')}>
          {t('buyer_action')}
        </Button>
        <Button type="button" onClick={() => open('seller')}>
          {t('seller_action')}
        </Button>
      </div>

      <Dialog open={resolution !== null} onOpenChange={close}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{resolution ? t(`${resolution}_title`) : null}</DialogTitle>
            <DialogDescription>
              {resolution ? t(`${resolution}_description`) : null}
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-2">
            <Label htmlFor={fieldId}>{t('notes_label')}</Label>
            <textarea
              id={fieldId}
              className="min-h-28 rounded-md border border-border bg-bg-elevated p-3 text-sm outline-none placeholder:text-text-muted focus:ring-1 focus:ring-coral"
              value={notes}
              placeholder={t('notes_placeholder')}
              aria-invalid={length > DISPUTE_RESOLUTION_NOTES_MAX || Boolean(error)}
              aria-describedby={describedBy}
              onChange={(event) => {
                setNotes(event.currentTarget.value);
                if (error) setError('');
              }}
            />
            <CharCounter
              id={counterId}
              count={length}
              min={DISPUTE_RESOLUTION_NOTES_MIN}
              max={DISPUTE_RESOLUTION_NOTES_MAX}
            />
            {notesHint ? (
              <p id={hintId} className="text-sm text-text-secondary">
                {notesHint}
              </p>
            ) : null}
            {error ? (
              <p id={errorId} role="alert" className="text-sm text-red-600 dark:text-red-400">
                {error}
              </p>
            ) : null}
          </div>
          <div className="flex flex-wrap justify-end gap-3">
            <Button
              type="button"
              variant="ghost"
              disabled={resolve.isPending}
              onClick={() => close(false)}
            >
              {t('cancel')}
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={!notesValid || resolve.isPending}
              onClick={confirm}
            >
              {resolve.isPending ? t('resolving') : resolution ? t(`${resolution}_action`) : null}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </section>
  );
}

function AdminDisputeDetail({
  disputeId,
  viewerId,
}: { disputeId: string; viewerId: string | undefined }) {
  const t = useTranslations('admin');
  const transactionError = useTransactionError();
  const dispute = useAdminDispute(disputeId);
  const postMessage = usePostAdminDisputeMessage(disputeId);
  const uploadImage = useUploadAdminDisputeImage(disputeId);
  const thread = dispute.data;

  // `isPending` también cubre la espera de la sesión (consulta aún deshabilitada).
  if (dispute.isPending) {
    return (
      <div className="rounded-lg border border-border bg-bg-card p-5 text-sm text-text-secondary">
        {t('loading')}
      </div>
    );
  }

  if (dispute.isError || !thread) {
    const missing = dispute.error instanceof NotFoundError;
    return (
      <div role="alert" className="rounded-lg border border-red-500/40 bg-red-500/10 p-5 text-sm">
        {missing ? t('missing') : `${t('load_error')} ${transactionError(dispute.error)}`}
      </div>
    );
  }

  const resolvable = RESOLVABLE_STATUSES.includes(thread.status);
  const mine = thread.assigned_admin_id === viewerId;

  return (
    <div className="space-y-6">
      {resolvable && viewerId ? (
        <DisputeAssignment
          disputeId={disputeId}
          assigneeId={thread.assigned_admin_id}
          assigneeName={thread.assigned_admin_name}
          viewerId={viewerId}
        />
      ) : null}
      <TransactionSummary tx={thread.transaction} />
      <SellerProof proofUrl={thread.transaction.transfer_proof_url} />
      <DisputeThread
        thread={mine ? thread : { ...thread, can_post: false }}
        onPost={(input) => postMessage.mutateAsync(input)}
        onUploadImage={(file) => uploadImage.mutateAsync(file)}
        isPosting={postMessage.isPending}
        {...(viewerId ? { viewerId } : {})}
        title={t('thread_title')}
        emptyHint={t('thread_empty')}
        closedHint={resolvable ? t('thread_assign_first') : t('thread_closed')}
      />
      {resolvable && mine ? <ResolvePanel disputeId={disputeId} /> : null}
    </div>
  );
}

export default function AdminDisputePage({
  params,
}: {
  params: Promise<{ disputeId: string }>;
}) {
  const { disputeId } = use(params);
  const t = useTranslations('admin');
  const session = useSession();
  // El id que entiende la API es el local (`/me`), no el de la sesión (el `sub` de Cognito).
  const me = useMe();
  // El proxy ya redirige sin el grupo admin; esto cubre sesiones que cambian en cliente.
  if (session.status === 'authenticated' && !session.data?.user?.isAdmin) notFound();

  return (
    <main className="container mx-auto max-w-3xl px-4 py-10">
      <Link
        href="/admin"
        className="mb-6 inline-flex items-center gap-1 text-sm text-text-secondary hover:text-text-primary"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        {t('back')}
      </Link>
      <header className="mb-8">
        <p className="text-sm font-medium uppercase text-accent">{t('kicker')}</p>
        <h1 className="display mt-1 text-5xl">{t('review_title')}</h1>
      </header>
      <AdminDisputeDetail disputeId={disputeId} viewerId={me.data?.id} />
    </main>
  );
}
