'use client';
import { CharCounter } from '@/components/form/char-counter';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { getTransactionErrorMessage } from '@/features/transactions/lib/errors';
import { formatEventDate } from '@/features/transactions/lib/labels';
import { cn } from '@/lib/utils';
import {
  DISPUTE_MESSAGE_MAX,
  type DisputeMessageAuthorRole,
  type DisputeStatus,
  type DisputeThread as DisputeThreadData,
} from '@dorsal/schemas';
import { Send } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useId, useState } from 'react';

const DISPUTE_MESSAGE_MIN = 1;

const RESOLVED_STATUSES: DisputeStatus[] = ['resolved_seller', 'resolved_buyer', 'auto_resolved'];

export type DisputeThreadProps = {
  thread: DisputeThreadData;
  /** Envía un mensaje. Si falla, el error se muestra bajo la caja de respuesta. */
  onPost?: (body: string) => Promise<unknown>;
  isPosting?: boolean;
  /** Usuario que mira el hilo: sus mensajes van a la derecha. Sin él, se usa `viewer_role`. */
  viewerId?: string;
  title?: string;
  /** Texto cuando aún no hay mensajes aparte del motivo. */
  emptyHint?: string;
  /** Explicación cuando no se puede escribir (`can_post` falso). */
  closedHint?: string;
  /** `id` del bloque, para enlazar con `#ancla` desde notificaciones o listados. */
  id?: string;
  className?: string;
};

type Bubble = {
  key: string;
  authorId: string;
  role: DisputeMessageAuthorRole;
  name: string | null;
  body: string;
  createdAt: string;
  label?: string;
};

/** Colores de la etiqueta de estado de una disputa (también en «Mis disputas» y admin). */
export function disputeStatusClass(status: DisputeStatus) {
  if (status === 'open') return 'bg-amber-100 text-amber-800';
  if (status === 'admin_reviewing') return 'bg-blue-100 text-blue-800';
  return 'bg-bg-elevated text-text-secondary';
}

function bubbleClass(role: DisputeMessageAuthorRole, own: boolean) {
  if (own) return 'bg-coral/10';
  if (role === 'admin') return 'border border-blue-500/40 bg-blue-500/10';
  return 'bg-bg-elevated';
}

export function DisputeThread({
  thread,
  onPost,
  isPosting = false,
  viewerId,
  title,
  emptyHint,
  closedHint,
  id,
  className,
}: DisputeThreadProps) {
  const t = useTranslations('dispute_thread');
  const fieldId = useId();
  const [body, setBody] = useState('');
  const [error, setError] = useState('');
  const length = body.trim().length;
  const tooLong = length > DISPUTE_MESSAGE_MAX;
  const empty = length < DISPUTE_MESSAGE_MIN;
  const resolved = RESOLVED_STATUSES.includes(thread.status);
  const canWrite = thread.can_post && Boolean(onPost);

  // El motivo no llega como mensaje: se pinta como primer mensaje de quien abrió la disputa.
  const bubbles: Bubble[] = [
    {
      key: 'reason',
      authorId: thread.opened_by,
      role: thread.opened_by === thread.transaction.seller_id ? 'seller' : 'buyer',
      name:
        thread.opened_by === thread.transaction.seller_id
          ? thread.transaction.seller_name
          : thread.transaction.buyer_name,
      body: thread.reason,
      createdAt: thread.created_at,
      label: t('reason_label'),
    },
    ...thread.messages.map((message) => ({
      key: message.id,
      authorId: message.author_id,
      role: message.author_role,
      name: message.author_name,
      body: message.body,
      createdAt: message.created_at,
    })),
  ];

  function isOwn(bubble: Bubble) {
    if (viewerId) return bubble.authorId === viewerId;
    return bubble.role === thread.viewer_role;
  }

  function roleLabel(role: DisputeMessageAuthorRole) {
    if (role === 'buyer') return t('role_buyer');
    if (role === 'seller') return t('role_seller');
    return t('role_admin');
  }

  function authorLabel(bubble: Bubble) {
    if (isOwn(bubble)) return t('you');
    return bubble.name ?? roleLabel(bubble.role);
  }

  function disabledReason() {
    if (isPosting) return t('sending');
    if (empty) return t('empty_hint');
    if (tooLong) return t('max_hint', { max: DISPUTE_MESSAGE_MAX });
    return null;
  }

  async function submit() {
    if (!onPost || empty || tooLong || isPosting) return;
    setError('');
    try {
      await onPost(body.trim());
    } catch (postError) {
      setError(getTransactionErrorMessage(postError));
      return;
    }
    setBody('');
  }

  const reason = disabledReason();
  const counterId = `${fieldId}-counter`;
  const hintId = `${fieldId}-hint`;
  const errorId = `${fieldId}-error`;
  const describedBy = [counterId, reason ? hintId : null, error ? errorId : null]
    .filter(Boolean)
    .join(' ');

  return (
    <section
      id={id}
      aria-labelledby={`${fieldId}-title`}
      className={cn('space-y-4 rounded-lg border border-border bg-bg-card p-5', className)}
    >
      <header className="flex flex-wrap items-center justify-between gap-2">
        <h2 id={`${fieldId}-title`} className="font-semibold">
          {title ?? t('title')}
        </h2>
        <span
          className={cn(
            'rounded-full px-2.5 py-0.5 text-xs font-medium',
            disputeStatusClass(thread.status),
          )}
        >
          {t(`status.${thread.status}`)}
        </span>
      </header>

      <ol className="space-y-3" aria-label={t('messages_label')}>
        {bubbles.map((bubble) => {
          const own = isOwn(bubble);
          return (
            <li key={bubble.key} className={cn('flex', own ? 'justify-end' : 'justify-start')}>
              <div
                className={cn(
                  'max-w-[85%] rounded-lg px-3 py-2 text-sm text-text-primary',
                  bubbleClass(bubble.role, own),
                )}
              >
                <p className="text-xs text-text-secondary">
                  <span className="font-medium text-text-primary">{authorLabel(bubble)}</span>
                  {' · '}
                  {roleLabel(bubble.role)}
                  {' · '}
                  <time dateTime={bubble.createdAt}>{formatEventDate(bubble.createdAt)}</time>
                </p>
                {bubble.label ? (
                  <p className="mt-1 text-xs font-medium uppercase text-text-secondary">
                    {bubble.label}
                  </p>
                ) : null}
                <p className="mt-1 whitespace-pre-wrap break-words">{bubble.body}</p>
              </div>
            </li>
          );
        })}
      </ol>

      {thread.messages.length === 0 && !resolved ? (
        <p className="text-sm text-text-secondary">{emptyHint ?? t('no_messages')}</p>
      ) : null}

      {resolved ? (
        <div className="rounded-md border border-border bg-bg-elevated p-3 text-sm">
          <p className="font-medium">
            {t('resolution_title')}
            {thread.resolved_at ? (
              <>
                {' · '}
                <time dateTime={thread.resolved_at} className="font-normal text-text-secondary">
                  {formatEventDate(thread.resolved_at)}
                </time>
              </>
            ) : null}
          </p>
          <p className="mt-1 whitespace-pre-wrap break-words text-text-secondary">
            {thread.resolution_notes ?? t('resolution_no_notes')}
          </p>
        </div>
      ) : null}

      {canWrite ? (
        <div className="grid gap-2">
          <Label htmlFor={fieldId}>{t('reply_label')}</Label>
          <textarea
            id={fieldId}
            className="min-h-24 rounded-md border border-border bg-bg-elevated p-3 text-sm outline-none placeholder:text-text-muted focus:ring-1 focus:ring-coral"
            value={body}
            placeholder={t('reply_placeholder')}
            aria-invalid={tooLong || Boolean(error)}
            aria-describedby={describedBy}
            onChange={(event) => {
              setBody(event.currentTarget.value);
              if (error) setError('');
            }}
          />
          <CharCounter
            id={counterId}
            count={length}
            min={DISPUTE_MESSAGE_MIN}
            max={DISPUTE_MESSAGE_MAX}
          />
          {error ? (
            <p id={errorId} role="alert" className="text-sm text-red-600">
              {error}
            </p>
          ) : null}
          <div className="flex flex-wrap items-center justify-end gap-3">
            {reason ? (
              <p id={hintId} className="text-sm text-text-secondary">
                {reason}
              </p>
            ) : null}
            <Button type="button" disabled={Boolean(reason)} onClick={submit}>
              <Send />
              {t('send')}
            </Button>
          </div>
        </div>
      ) : (
        <p className="text-sm text-text-secondary">
          {closedHint ?? (resolved ? t('closed_resolved') : t('closed_readonly'))}
        </p>
      )}
    </section>
  );
}
