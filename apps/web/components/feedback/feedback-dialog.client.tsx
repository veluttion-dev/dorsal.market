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
import {
  FEEDBACK_ATTACHMENT_TYPES,
  FEEDBACK_MAX_ATTACHMENTS,
  FEEDBACK_MAX_ATTACHMENT_BYTES,
} from '@/lib/feedback/validation';
import { useTranslations } from 'next-intl';
import { useRef, useState } from 'react';
import { toast } from 'sonner';

type FeedbackDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

const MIN_MESSAGE_LENGTH = 20;
const MAX_MB = FEEDBACK_MAX_ATTACHMENT_BYTES / (1024 * 1024);

type Attachment = { filename: string; contentType: string; content: string; previewUrl: string };

function readAsBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result ?? '');
      resolve(result.slice(result.indexOf(',') + 1));
    };
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

export function FeedbackDialog({ open, onOpenChange }: FeedbackDialogProps) {
  const t = useTranslations('feedback');
  const [message, setMessage] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [attachError, setAttachError] = useState('');
  const fileInput = useRef<HTMLInputElement>(null);

  async function addFiles(files: FileList | null) {
    if (!files?.length) return;
    const next = [...attachments];
    let problem = '';
    for (const file of Array.from(files)) {
      if (next.length >= FEEDBACK_MAX_ATTACHMENTS) {
        problem = t('images_too_many', { max: FEEDBACK_MAX_ATTACHMENTS });
        break;
      }
      if (!(FEEDBACK_ATTACHMENT_TYPES as readonly string[]).includes(file.type)) {
        problem = t('images_invalid_type', { name: file.name });
        continue;
      }
      if (file.size > FEEDBACK_MAX_ATTACHMENT_BYTES) {
        problem = t('images_too_big', { name: file.name, mb: MAX_MB });
        continue;
      }
      try {
        next.push({
          filename: file.name,
          contentType: file.type,
          content: await readAsBase64(file),
          previewUrl: URL.createObjectURL(file),
        });
      } catch {
        problem = t('images_read_error', { name: file.name });
      }
    }
    setAttachments(next);
    setAttachError(problem);
    if (fileInput.current) fileInput.current.value = '';
  }

  function removeAttachment(index: number) {
    const removed = attachments[index];
    if (removed) URL.revokeObjectURL(removed.previewUrl);
    setAttachments(attachments.filter((_, i) => i !== index));
    setAttachError('');
  }

  async function submitFeedback() {
    const trimmedMessage = message.trim();
    const trimmedEmail = contactEmail.trim();

    if (trimmedMessage.length < MIN_MESSAGE_LENGTH) {
      setError(t('min_length_error'));
      return;
    }

    setError('');
    setSubmitting(true);

    try {
      const response = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          message: trimmedMessage,
          contactEmail: trimmedEmail || undefined,
          pageUrl: window.location.href,
          attachments: attachments.length
            ? attachments.map(({ filename, contentType, content }) => ({
                filename,
                contentType,
                content,
              }))
            : undefined,
        }),
      });

      if (response.status === 429) {
        toast.error(t('rate_limited'));
        return;
      }

      if (!response.ok) {
        toast.error(t('error'));
        return;
      }

      toast.success(t('success'));
      setMessage('');
      setContactEmail('');
      for (const a of attachments) URL.revokeObjectURL(a.previewUrl);
      setAttachments([]);
      setAttachError('');
      onOpenChange(false);
    } catch {
      toast.error(t('error'));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t('title')}</DialogTitle>
          <DialogDescription>{t('description')}</DialogDescription>
        </DialogHeader>

        <div className="grid gap-2">
          <Label htmlFor="feedback-message">{t('message_label')}</Label>
          <textarea
            id="feedback-message"
            className="min-h-32 rounded-md border border-border bg-bg-elevated p-3 text-sm shadow-sm outline-none placeholder:text-text-muted focus:ring-1 focus:ring-coral disabled:cursor-not-allowed disabled:opacity-50"
            value={message}
            placeholder={t('message_placeholder')}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? 'feedback-message-error' : undefined}
            disabled={submitting}
            onChange={(event) => {
              setMessage(event.currentTarget.value);
              if (error) setError('');
            }}
          />
          {error ? (
            <p id="feedback-message-error" className="text-sm text-red-600 dark:text-red-400">
              {error}
            </p>
          ) : null}
        </div>

        <div className="grid gap-2">
          <Label htmlFor="feedback-contact-email">{t('email_label')}</Label>
          <Input
            id="feedback-contact-email"
            type="email"
            value={contactEmail}
            aria-describedby="feedback-contact-email-helper"
            disabled={submitting}
            onChange={(event) => setContactEmail(event.currentTarget.value)}
          />
          <p id="feedback-contact-email-helper" className="text-sm text-text-secondary">
            {t('email_helper')}
          </p>
        </div>

        <div className="grid gap-2">
          <Label htmlFor="feedback-images">{t('images_label')}</Label>
          <input
            ref={fileInput}
            id="feedback-images"
            type="file"
            multiple
            accept={FEEDBACK_ATTACHMENT_TYPES.join(',')}
            className="sr-only"
            disabled={submitting || attachments.length >= FEEDBACK_MAX_ATTACHMENTS}
            onChange={(event) => void addFiles(event.currentTarget.files)}
          />
          <Button
            type="button"
            variant="outline"
            className="w-fit"
            disabled={submitting || attachments.length >= FEEDBACK_MAX_ATTACHMENTS}
            onClick={() => fileInput.current?.click()}
          >
            {t('images_add')}
          </Button>
          <p className="text-sm text-text-secondary">
            {t('images_helper', { max: FEEDBACK_MAX_ATTACHMENTS, mb: MAX_MB })}
          </p>
          {attachError ? (
            <p role="alert" className="text-sm text-red-600 dark:text-red-400">
              {attachError}
            </p>
          ) : null}
          {attachments.length ? (
            <ul className="flex flex-wrap gap-3">
              {attachments.map((attachment, index) => (
                <li key={`${attachment.filename}-${index}`} className="relative">
                  <img
                    src={attachment.previewUrl}
                    alt={attachment.filename}
                    className="h-20 w-20 rounded-md border border-border object-cover"
                  />
                  <button
                    type="button"
                    aria-label={t('images_remove', { name: attachment.filename })}
                    disabled={submitting}
                    className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full bg-coral-button text-xs font-bold text-on-coral"
                    onClick={() => removeAttachment(index)}
                  >
                    ×
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
        </div>

        <Button type="button" disabled={submitting} onClick={submitFeedback}>
          {submitting ? t('submitting') : t('submit')}
        </Button>
      </DialogContent>
    </Dialog>
  );
}
