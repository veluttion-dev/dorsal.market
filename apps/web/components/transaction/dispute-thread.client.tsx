'use client';
import { CharCounter } from '@/components/form/char-counter';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { useTransactionError } from '@/features/transactions/hooks/use-transaction-error';
import { formatEventDate } from '@/features/transactions/lib/labels';
import { cn } from '@/lib/utils';
import {
  DISPUTE_IMAGE_MAX,
  DISPUTE_IMAGE_MAX_BYTES,
  DISPUTE_IMAGE_TYPES,
  DISPUTE_MESSAGE_MAX,
  type DisputeMessageAuthorRole,
  type DisputeMessageImage,
  type DisputeStatus,
  type DisputeThread as DisputeThreadData,
} from '@dorsal/schemas';
import { CircleCheck, CircleX, ImagePlus, Send, ShieldCheck, X } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { type ClipboardEvent, useEffect, useId, useRef, useState } from 'react';

const IMAGE_MAX_MB = DISPUTE_IMAGE_MAX_BYTES / (1024 * 1024);

const RESOLVED_STATUSES: DisputeStatus[] = ['resolved_seller', 'resolved_buyer', 'auto_resolved'];

export type DisputeThreadProps = {
  thread: DisputeThreadData;
  /**
   * Envía un mensaje (texto recortado y claves de las imágenes ya subidas). Si falla, el
   * error se muestra bajo la caja de respuesta y se conservan texto e imágenes.
   */
  onPost?: (input: DisputeMessageDraft) => Promise<unknown>;
  /** Sube una imagen y devuelve su clave. Sin ella no se ofrece adjuntar imágenes. */
  onUploadImage?: (file: File) => Promise<string>;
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

export type DisputeMessageDraft = { body: string; image_keys: string[] };

type Bubble = {
  key: string;
  authorId: string;
  role: DisputeMessageAuthorRole;
  name: string | null;
  body: string;
  createdAt: string;
  images: DisputeMessageImage[];
  label?: string;
};

/** Imagen elegida y aún no enviada. `key` se guarda tras subirla para no repetir la subida. */
type Attachment = { id: string; file: File; previewUrl: string; key?: string };

let attachmentSeq = 0;

/** Colores de la etiqueta de estado de una disputa (también en «Mis disputas» y admin). */
export function disputeStatusClass(status: DisputeStatus) {
  if (status === 'open') return 'border border-coral text-accent';
  if (status === 'admin_reviewing') return 'bg-olive-subtle text-olive';
  return 'bg-bg-elevated text-text-secondary';
}

type Outcome = 'won' | 'lost' | 'neutral' | null;

/** Resultado de una disputa resuelta desde el punto de vista de quien la mira. */
function disputeOutcome(status: DisputeStatus, viewerRole: DisputeMessageAuthorRole): Outcome {
  if (status !== 'resolved_buyer' && status !== 'resolved_seller') {
    return status === 'auto_resolved' ? 'neutral' : null;
  }
  if (viewerRole === 'admin') return 'neutral';
  const winner: DisputeMessageAuthorRole = status === 'resolved_buyer' ? 'buyer' : 'seller';
  return viewerRole === winner ? 'won' : 'lost';
}

const OUTCOME_BADGE: Record<'won' | 'lost', string> = {
  won: 'bg-emerald-500 text-white',
  lost: 'bg-red-500 text-white',
};

function bubbleClass(role: DisputeMessageAuthorRole, own: boolean) {
  if (own) return 'bg-coral/10';
  if (role === 'admin') return 'border border-blue-500/40 bg-blue-500/10';
  return 'bg-bg-elevated';
}

export function DisputeThread({
  thread,
  onPost,
  onUploadImage,
  isPosting = false,
  viewerId,
  title,
  emptyHint,
  closedHint,
  id,
  className,
}: DisputeThreadProps) {
  const transactionError = useTransactionError();
  const t = useTranslations('dispute_thread');
  const locale = useLocale();
  const fieldId = useId();
  const [body, setBody] = useState('');
  const [error, setError] = useState('');
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [attachError, setAttachError] = useState('');
  // Envío propio en curso: primero se suben las imágenes y luego se publica el mensaje.
  const [phase, setPhase] = useState<'idle' | 'uploading' | 'posting'>('idle');
  const fileInput = useRef<HTMLInputElement>(null);
  const length = body.trim().length;
  const tooLong = length > DISPUTE_MESSAGE_MAX;
  const empty = length === 0 && attachments.length === 0;
  const busy = isPosting || phase !== 'idle';
  const resolved = RESOLVED_STATUSES.includes(thread.status);
  const canWrite = thread.can_post && Boolean(onPost);
  const canAttach = Boolean(onUploadImage);
  const attachFull = attachments.length >= DISPUTE_IMAGE_MAX;

  // Libera las vistas previas que sigan vivas al desmontar.
  const attachmentsRef = useRef(attachments);
  attachmentsRef.current = attachments;
  useEffect(
    () => () => {
      for (const attachment of attachmentsRef.current) URL.revokeObjectURL(attachment.previewUrl);
    },
    [],
  );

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
      images: [],
      label: t('reason_label'),
    },
    ...thread.messages.map((message) => ({
      key: message.id,
      authorId: message.author_id,
      role: message.author_role,
      name: message.author_name,
      body: message.body,
      createdAt: message.created_at,
      images: message.images,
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
    if (phase === 'uploading') return t('images_uploading');
    if (isPosting || phase === 'posting') return t('sending');
    if (empty) return t('empty_hint');
    if (tooLong) return t('max_hint', { max: DISPUTE_MESSAGE_MAX });
    return null;
  }

  function addFiles(files: File[]) {
    if (files.length === 0 || busy) return;
    const next = [...attachments];
    let problem = '';
    for (const file of files) {
      if (next.length >= DISPUTE_IMAGE_MAX) {
        problem = t('images_too_many', { max: DISPUTE_IMAGE_MAX });
        break;
      }
      if (!(DISPUTE_IMAGE_TYPES as readonly string[]).includes(file.type)) {
        problem = t('images_invalid_type', { name: file.name });
        continue;
      }
      if (file.size > DISPUTE_IMAGE_MAX_BYTES) {
        problem = t('images_too_big', { name: file.name, mb: IMAGE_MAX_MB });
        continue;
      }
      attachmentSeq += 1;
      next.push({ id: `attachment-${attachmentSeq}`, file, previewUrl: URL.createObjectURL(file) });
    }
    setAttachments(next);
    setAttachError(problem);
    if (error) setError('');
    if (fileInput.current) fileInput.current.value = '';
  }

  function removeAttachment(attachmentId: string) {
    const removed = attachments.find((attachment) => attachment.id === attachmentId);
    if (removed) URL.revokeObjectURL(removed.previewUrl);
    setAttachments(attachments.filter((attachment) => attachment.id !== attachmentId));
    setAttachError('');
    if (error) setError('');
  }

  // Pegar una captura en la caja la adjunta; el texto pegado sigue su curso normal.
  function onPaste(event: ClipboardEvent<HTMLTextAreaElement>) {
    if (!canAttach) return;
    const images = Array.from(event.clipboardData.files).filter((file) =>
      file.type.startsWith('image/'),
    );
    if (images.length === 0) return;
    if (!event.clipboardData.getData('text/plain')) event.preventDefault();
    addFiles(images);
  }

  /** Sube en paralelo las imágenes sin clave. Devuelve las claves o `null` si alguna falla. */
  async function uploadPending(): Promise<string[] | null> {
    const pending = attachments;
    if (pending.length === 0) return [];
    if (!onUploadImage) return null;
    const results = await Promise.allSettled(
      pending.map((attachment) =>
        attachment.key ? Promise.resolve(attachment.key) : onUploadImage(attachment.file),
      ),
    );
    const uploaded = new Map<string, string>();
    let failure: unknown = null;
    results.forEach((result, index) => {
      const attachment = pending[index];
      if (!attachment) return;
      if (result.status === 'fulfilled') uploaded.set(attachment.id, result.value);
      else failure ??= result.reason;
    });
    // Las que sí subieron guardan su clave: al reintentar solo se suben las que fallaron.
    setAttachments((current) =>
      current.map((attachment) => {
        const key = uploaded.get(attachment.id);
        return key ? { ...attachment, key } : attachment;
      }),
    );
    if (failure !== null) {
      setError(transactionError(failure));
      return null;
    }
    return pending.map((attachment) => uploaded.get(attachment.id) ?? '');
  }

  async function submit() {
    if (!onPost || empty || tooLong || busy) return;
    setError('');
    if (attachments.length > 0) setPhase('uploading');
    const imageKeys = await uploadPending();
    if (imageKeys === null) {
      setPhase('idle');
      return;
    }
    setPhase('posting');
    try {
      await onPost({ body: body.trim(), image_keys: imageKeys });
    } catch (postError) {
      setError(transactionError(postError));
      return;
    } finally {
      setPhase('idle');
    }
    for (const attachment of attachments) URL.revokeObjectURL(attachment.previewUrl);
    setAttachments([]);
    setAttachError('');
    setBody('');
  }

  const outcome = disputeOutcome(thread.status, thread.viewer_role);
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
            outcome === 'won' || outcome === 'lost'
              ? OUTCOME_BADGE[outcome]
              : disputeStatusClass(thread.status),
          )}
        >
          {t(`status.${thread.status}`)}
        </span>
      </header>
      {outcome === 'won' || outcome === 'lost' ? (
        <output
          data-testid={`dispute-outcome-${outcome}`}
          className={cn(
            'flex items-center gap-4 rounded-lg border-l-4 p-4 shadow-sm ring-1',
            outcome === 'won'
              ? 'border-emerald-500 bg-emerald-500/15 ring-emerald-500/30'
              : 'border-red-500 bg-red-500/15 ring-red-500/30',
          )}
        >
          <span
            aria-hidden="true"
            className={cn(
              'flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-white',
              outcome === 'won' ? 'bg-emerald-500' : 'bg-red-500',
            )}
          >
            {outcome === 'won' ? (
              <CircleCheck className="h-6 w-6" />
            ) : (
              <CircleX className="h-6 w-6" />
            )}
          </span>
          <span className="space-y-0.5">
            <strong
              className={cn(
                'block text-base font-bold',
                outcome === 'won'
                  ? 'text-emerald-700 dark:text-emerald-300'
                  : 'text-red-700 dark:text-red-300',
              )}
            >
              {t(outcome === 'won' ? 'outcome_won_title' : 'outcome_lost_title')}
            </strong>
            <span className="block text-sm text-text-primary">
              {t(outcome === 'won' ? 'outcome_won_body' : 'outcome_lost_body')}
            </span>
          </span>
        </output>
      ) : null}
      {thread.viewer_role !== 'admin' &&
      (thread.status === 'admin_reviewing' || thread.status === 'open') ? (
        <output
          data-testid="dispute-admin-reviewing"
          className="flex items-center gap-4 rounded-lg border-l-4 border-blue-500 bg-blue-500/15 p-4 shadow-sm ring-1 ring-blue-500/30"
        >
          <span
            aria-hidden="true"
            className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-blue-500 text-white"
          >
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-blue-400 opacity-40" />
            <ShieldCheck className="relative h-6 w-6" />
          </span>
          <span className="space-y-0.5">
            <strong className="block text-base font-bold text-blue-700 dark:text-blue-300">
              {t('admin_reviewing_title')}
            </strong>
            <span className="block text-sm text-text-primary">{t('admin_reviewing_body')}</span>
          </span>
        </output>
      ) : null}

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
                  <time dateTime={bubble.createdAt}>
                    {formatEventDate(bubble.createdAt, locale)}
                  </time>
                </p>
                {bubble.label ? (
                  <p className="mt-1 text-xs font-medium uppercase text-text-secondary">
                    {bubble.label}
                  </p>
                ) : null}
                {bubble.body ? (
                  <p className="mt-1 whitespace-pre-wrap break-words">{bubble.body}</p>
                ) : null}
                {bubble.images.length > 0 ? (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {bubble.images.map((image, index) => (
                      <a
                        key={image.key}
                        href={image.url}
                        target="_blank"
                        rel="noreferrer"
                        className="block rounded-md focus:outline-none focus:ring-2 focus:ring-coral"
                      >
                        <img
                          src={image.url}
                          alt={t('image_alt', {
                            index: index + 1,
                            count: bubble.images.length,
                            author: authorLabel(bubble),
                          })}
                          loading="lazy"
                          className="h-24 w-24 rounded-md border border-border object-cover"
                        />
                      </a>
                    ))}
                  </div>
                ) : null}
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
                  {formatEventDate(thread.resolved_at, locale)}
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
            onPaste={onPaste}
            onChange={(event) => {
              setBody(event.currentTarget.value);
              if (error) setError('');
            }}
          />
          <CharCounter id={counterId} count={length} max={DISPUTE_MESSAGE_MAX} />
          {canAttach ? (
            <div className="grid gap-2">
              <input
                ref={fileInput}
                type="file"
                multiple
                tabIndex={-1}
                aria-label={t('images_input')}
                accept={DISPUTE_IMAGE_TYPES.join(',')}
                className="sr-only"
                disabled={busy || attachFull}
                onChange={(event) => addFiles(Array.from(event.currentTarget.files ?? []))}
              />
              <div className="flex flex-wrap items-center gap-3">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={busy || attachFull}
                  onClick={() => fileInput.current?.click()}
                >
                  <ImagePlus />
                  {t('images_add')}
                </Button>
                <p className="text-xs text-text-secondary">
                  {t('images_helper', {
                    count: attachments.length,
                    max: DISPUTE_IMAGE_MAX,
                    mb: IMAGE_MAX_MB,
                  })}
                </p>
              </div>
              {attachError ? (
                <p role="alert" className="text-sm text-red-600 dark:text-red-400">
                  {attachError}
                </p>
              ) : null}
              {attachments.length > 0 ? (
                <ul className="flex flex-wrap gap-3" aria-label={t('images_selected')}>
                  {attachments.map((attachment) => (
                    <li key={attachment.id} className="relative">
                      <img
                        src={attachment.previewUrl}
                        alt={t('images_preview_alt', { name: attachment.file.name })}
                        className="h-20 w-20 rounded-md border border-border object-cover"
                      />
                      <button
                        type="button"
                        aria-label={t('images_remove', { name: attachment.file.name })}
                        disabled={busy}
                        className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full bg-coral text-on-coral disabled:opacity-50"
                        onClick={() => removeAttachment(attachment.id)}
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          ) : null}
          {error ? (
            <p id={errorId} role="alert" className="text-sm text-red-600 dark:text-red-400">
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
