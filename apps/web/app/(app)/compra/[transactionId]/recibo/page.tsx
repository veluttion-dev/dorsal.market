'use client';
import { Button } from '@/components/ui/button';
import { useBuyerTransaction } from '@/features/transactions/hooks/use-buyer-transaction';
import { EVENT_LABEL, STATUS_LABEL } from '@/features/transactions/lib/labels';
import { formatPrice } from '@dorsal/domain';
import type { BuyerTransactionDetail, TimelineEvent } from '@dorsal/schemas';
import { Printer } from 'lucide-react';
import Link from 'next/link';
import { type ReactNode, use } from 'react';

// Al imprimir solo se ve el recibo: oculta la cabecera y el pie del layout sin tocarlos.
const PRINT_ONLY_RECEIPT = `
@media print {
  body * { visibility: hidden; }
  #receipt, #receipt * { visibility: visible; }
  #receipt { position: absolute; inset: 0 auto auto 0; width: 100%; }
}
`;

function formatDateTime(value: string) {
  return new Intl.DateTimeFormat('es-ES', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(value));
}

function eventLabel(event: TimelineEvent) {
  return 'type' in event ? EVENT_LABEL[event.type] : event.label;
}

function eventDate(event: TimelineEvent) {
  return 'at' in event ? event.at : event.completed_at;
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid gap-1 border-b border-border py-3 last:border-b-0 sm:grid-cols-[200px_1fr] print:grid-cols-[200px_1fr] print:border-gray-300">
      <dt className="text-sm text-text-secondary print:text-gray-600">{label}</dt>
      <dd className="font-medium">{children}</dd>
    </div>
  );
}

function Receipt({ tx }: { tx: BuyerTransactionDetail }) {
  const { order_summary: order, seller_contact: seller } = tx;
  const datedEvents = tx.timeline.flatMap((event) => {
    const date = eventDate(event);
    return date ? [{ label: eventLabel(event), date }] : [];
  });

  return (
    <article
      id="receipt"
      className="rounded-lg border border-border bg-bg-card p-6 print:rounded-none print:border-0 print:bg-white print:p-0 print:text-black"
    >
      <header className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium uppercase text-accent">dorsal.market</p>
          <h1 className="mt-1 text-3xl font-bold">Recibo de compra</h1>
          <p className="mt-2 text-sm text-text-secondary print:text-gray-600">
            Operación {tx.transaction_id}
          </p>
        </div>
        <p className="text-2xl font-bold">{formatPrice(order.amount_eur)}</p>
      </header>

      <section aria-labelledby="receipt-order">
        <h2 id="receipt-order" className="text-lg font-semibold">
          Compra
        </h2>
        <dl className="mt-2">
          <Row label="Carrera">{order.race_name ?? 'Carrera sin nombre'}</Row>
          <Row label="Dorsal">{order.bib_number ?? 'Sin número asignado'}</Row>
          <Row label="Importe">{formatPrice(order.amount_eur)}</Row>
          <Row label="Estado">{STATUS_LABEL[tx.status]}</Row>
        </dl>
      </section>

      <section aria-labelledby="receipt-seller" className="mt-6">
        <h2 id="receipt-seller" className="text-lg font-semibold">
          Vendedor
        </h2>
        <dl className="mt-2">
          <Row label="Nombre">{seller.full_name ?? 'No disponible'}</Row>
          {seller.email && <Row label="Correo">{seller.email}</Row>}
        </dl>
      </section>

      <section aria-labelledby="receipt-dates" className="mt-6">
        <h2 id="receipt-dates" className="text-lg font-semibold">
          Fechas
        </h2>
        <dl className="mt-2">
          {datedEvents.map((event, index) => (
            <Row key={`${event.label}-${index}`} label={event.label}>
              {formatDateTime(event.date)}
            </Row>
          ))}
          {tx.seller_deadline_at && (
            <Row label="Plazo del vendedor">{formatDateTime(tx.seller_deadline_at)}</Row>
          )}
          {tx.buyer_deadline_at && (
            <Row label="Plazo para confirmar">{formatDateTime(tx.buyer_deadline_at)}</Row>
          )}
          {!datedEvents.length && !tx.seller_deadline_at && !tx.buyer_deadline_at && (
            <Row label="Fechas">Sin fechas registradas todavía</Row>
          )}
        </dl>
      </section>

      <p className="mt-8 text-xs text-text-secondary print:text-gray-600">
        Pago custodiado por dorsal.market hasta que se confirma el cambio de titularidad del dorsal.
      </p>
    </article>
  );
}

export default function PurchaseReceiptPage({
  params,
}: {
  params: Promise<{ transactionId: string }>;
}) {
  const { transactionId } = use(params);
  const buyer = useBuyerTransaction(transactionId);

  let content: ReactNode;
  if (buyer.data) {
    content = <Receipt tx={buyer.data} />;
  } else if (buyer.isError) {
    content = (
      <div
        role="alert"
        className="rounded-lg border border-border bg-bg-card p-6 text-text-secondary"
      >
        No se pudo cargar el recibo de esta compra.
      </div>
    );
  } else {
    content = (
      <div className="rounded-lg border border-border bg-bg-card p-6 text-text-secondary">
        Cargando recibo...
      </div>
    );
  }

  return (
    <main className="container mx-auto max-w-3xl px-4 py-10 print:max-w-none print:p-0">
      <style>{PRINT_ONLY_RECEIPT}</style>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 print:hidden">
        <Link href="/perfil/historial" className="text-sm text-text-secondary hover:underline">
          Volver a mis compras
        </Link>
        <div className="flex flex-wrap gap-3">
          <Button asChild variant="outline">
            <Link href={`/compra/${transactionId}`}>Ver seguimiento</Link>
          </Button>
          {buyer.data && (
            <Button type="button" onClick={() => window.print()}>
              <Printer className="mr-2 h-4 w-4" aria-hidden="true" />
              Imprimir recibo
            </Button>
          )}
        </div>
      </div>
      {content}
    </main>
  );
}
