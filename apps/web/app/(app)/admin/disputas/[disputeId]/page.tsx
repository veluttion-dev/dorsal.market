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
import {
  useAdminDispute,
  usePostAdminDisputeMessage,
  useResolveDispute,
  useUploadAdminDisputeImage,
} from '@/features/transactions/hooks/use-admin-disputes';
import { getTransactionErrorMessage } from '@/features/transactions/lib/errors';
import { STATUS_LABEL, formatEventDate } from '@/features/transactions/lib/labels';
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
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { type ReactNode, use, useId, useState } from 'react';
import { toast } from 'sonner';

const RESOLVABLE_STATUSES: DisputeStatus[] = ['open', 'admin_reviewing'];

const IMAGE_EXTENSION = /\.(png|jpe?g|webp|gif|avif)$/i;

const RESOLUTION_COPY: Record<
  DisputeResolution,
  { action: string; title: string; description: string; success: string }
> = {
  buyer: {
    action: 'Reembolsar al comprador',
    title: '¿Reembolsar al comprador?',
    description:
      'Se devolverá el importe íntegro al comprador y la operación pasará a «Reembolsada». La disputa se cerrará y se avisará a las dos partes. Esta acción no se puede deshacer.',
    success: 'Disputa resuelta: reembolso al comprador en curso.',
  },
  seller: {
    action: 'Liberar pago al vendedor',
    title: '¿Liberar el pago al vendedor?',
    description:
      'Se transferirá el pago al vendedor y la operación pasará a «Pago liberado». La disputa se cerrará y se avisará a las dos partes. Esta acción no se puede deshacer.',
    success: 'Disputa resuelta: pago liberado al vendedor.',
  },
};

function isImageUrl(url: string) {
  try {
    return IMAGE_EXTENSION.test(new URL(url, 'http://localhost').pathname);
  } catch {
    return false;
  }
}

function SummaryRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-wrap justify-between gap-2 py-2 text-sm">
      <dt className="text-text-secondary">{label}</dt>
      <dd className="font-medium">{children}</dd>
    </div>
  );
}

function TransactionSummary({ tx }: { tx: DisputeThreadTransaction }) {
  return (
    <section
      aria-labelledby="admin-dispute-summary"
      className="rounded-lg border border-border bg-bg-card p-5"
    >
      <h2 id="admin-dispute-summary" className="font-semibold">
        Resumen de la operación
      </h2>
      <dl className="mt-3 divide-y divide-border">
        <SummaryRow label="Carrera">{tx.race_name ?? 'Sin nombre'}</SummaryRow>
        <SummaryRow label="Dorsal">{tx.bib_number ?? '—'}</SummaryRow>
        <SummaryRow label="Importe">{formatPrice(Number(tx.amount_eur))}</SummaryRow>
        <SummaryRow label="Estado">{STATUS_LABEL[tx.status]}</SummaryRow>
        <SummaryRow label="Comprador">{tx.buyer_name ?? tx.buyer_id}</SummaryRow>
        <SummaryRow label="Vendedor">{tx.seller_name ?? tx.seller_id}</SummaryRow>
        {tx.disputed_at ? (
          <SummaryRow label="Disputa abierta">
            <time dateTime={tx.disputed_at}>{formatEventDate(tx.disputed_at)}</time>
          </SummaryRow>
        ) : null}
        <SummaryRow label="Operación">
          <span className="font-mono text-xs">{tx.transaction_id}</span>
        </SummaryRow>
      </dl>
    </section>
  );
}

function SellerProof({ proofUrl }: { proofUrl: string | null }) {
  return (
    <section
      aria-labelledby="admin-dispute-proof"
      className="space-y-3 rounded-lg border border-border bg-bg-card p-5"
    >
      <div className="flex items-start gap-3">
        <FileCheck2 className="mt-0.5 h-5 w-5 shrink-0 text-olive" aria-hidden="true" />
        <h2 id="admin-dispute-proof" className="font-semibold">
          Prueba del vendedor
        </h2>
      </div>
      {proofUrl ? (
        <>
          {isImageUrl(proofUrl) ? (
            <a href={proofUrl} target="_blank" rel="noreferrer" className="block">
              <img
                src={proofUrl}
                alt="Prueba de transferencia enviada por el vendedor"
                className="max-h-96 w-auto rounded-md border border-border object-contain"
              />
            </a>
          ) : null}
          <Button asChild variant="outline">
            <a href={proofUrl} target="_blank" rel="noreferrer">
              Abrir prueba en otra pestaña
            </a>
          </Button>
        </>
      ) : (
        <p className="text-sm text-text-secondary">El vendedor no ha enviado ninguna prueba.</p>
      )}
    </section>
  );
}

function ResolvePanel({ disputeId }: { disputeId: string }) {
  const fieldId = useId();
  const resolve = useResolveDispute(disputeId);
  const [resolution, setResolution] = useState<DisputeResolution | null>(null);
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const length = notes.trim().length;
  const notesValid =
    length >= DISPUTE_RESOLUTION_NOTES_MIN && length <= DISPUTE_RESOLUTION_NOTES_MAX;
  const copy = resolution ? RESOLUTION_COPY[resolution] : null;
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
      setError(getTransactionErrorMessage(resolveError));
      return;
    }
    toast.success(RESOLUTION_COPY[resolution].success);
    setResolution(null);
    setNotes('');
  }

  function hint() {
    if (length < DISPUTE_RESOLUTION_NOTES_MIN) {
      return `Explica la decisión con al menos ${DISPUTE_RESOLUTION_NOTES_MIN} caracteres.`;
    }
    if (length > DISPUTE_RESOLUTION_NOTES_MAX) {
      return `Las notas admiten como máximo ${DISPUTE_RESOLUTION_NOTES_MAX} caracteres.`;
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
        Dictar resolución
      </h2>
      <p className="text-sm text-text-secondary">
        Revisa la prueba y la conversación antes de decidir. Las notas se envían a las dos partes.
      </p>
      <div className="flex flex-wrap gap-3">
        <Button type="button" variant="outline" onClick={() => open('buyer')}>
          {RESOLUTION_COPY.buyer.action}
        </Button>
        <Button type="button" onClick={() => open('seller')}>
          {RESOLUTION_COPY.seller.action}
        </Button>
      </div>

      <Dialog open={resolution !== null} onOpenChange={close}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{copy?.title}</DialogTitle>
            <DialogDescription>{copy?.description}</DialogDescription>
          </DialogHeader>
          <div className="grid gap-2">
            <Label htmlFor={fieldId}>Notas de la resolución</Label>
            <textarea
              id={fieldId}
              className="min-h-28 rounded-md border border-border bg-bg-elevated p-3 text-sm outline-none placeholder:text-text-muted focus:ring-1 focus:ring-coral"
              value={notes}
              placeholder="Explica a las partes por qué tomas esta decisión."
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
              <p id={errorId} role="alert" className="text-sm text-red-600">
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
              Cancelar
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={!notesValid || resolve.isPending}
              onClick={confirm}
            >
              {resolve.isPending ? 'Resolviendo…' : copy?.action}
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
  const dispute = useAdminDispute(disputeId);
  const postMessage = usePostAdminDisputeMessage(disputeId);
  const uploadImage = useUploadAdminDisputeImage(disputeId);
  const thread = dispute.data;

  // `isPending` también cubre la espera de la sesión (consulta aún deshabilitada).
  if (dispute.isPending) {
    return (
      <div className="rounded-lg border border-border bg-bg-card p-5 text-sm text-text-secondary">
        Cargando disputa…
      </div>
    );
  }

  if (dispute.isError || !thread) {
    const missing = dispute.error instanceof NotFoundError;
    return (
      <div
        role="alert"
        className="rounded-lg border border-red-300 bg-red-50 p-5 text-sm text-red-700"
      >
        {missing
          ? 'Esta disputa no existe.'
          : `No se pudo cargar la disputa. ${getTransactionErrorMessage(dispute.error)}`}
      </div>
    );
  }

  const resolvable = RESOLVABLE_STATUSES.includes(thread.status);

  return (
    <div className="space-y-6">
      <TransactionSummary tx={thread.transaction} />
      <SellerProof proofUrl={thread.transaction.transfer_proof_url} />
      <DisputeThread
        thread={thread}
        onPost={(input) => postMessage.mutateAsync(input)}
        onUploadImage={(file) => uploadImage.mutateAsync(file)}
        isPosting={postMessage.isPending}
        {...(viewerId ? { viewerId } : {})}
        title="Conversación con las partes"
        emptyHint="Aún no hay mensajes. Pide a comprador o vendedor la información que necesites."
        closedHint="La disputa está resuelta: el hilo queda cerrado."
      />
      {resolvable ? <ResolvePanel disputeId={disputeId} /> : null}
    </div>
  );
}

export default function AdminDisputePage({
  params,
}: {
  params: Promise<{ disputeId: string }>;
}) {
  const { disputeId } = use(params);
  const session = useSession();
  // El proxy ya redirige sin el grupo admin; esto cubre sesiones que cambian en cliente.
  if (session.status === 'authenticated' && !session.data?.user?.isAdmin) notFound();

  return (
    <main className="container mx-auto max-w-3xl px-4 py-10">
      <Link
        href="/admin"
        className="mb-6 inline-flex items-center gap-1 text-sm text-text-secondary hover:text-text-primary"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Volver a las disputas
      </Link>
      <header className="mb-8">
        <p className="text-sm font-medium uppercase text-accent">Administración</p>
        <h1 className="mt-1 text-3xl font-bold">Revisar disputa</h1>
      </header>
      <AdminDisputeDetail disputeId={disputeId} viewerId={session.data?.user?.id} />
    </main>
  );
}
