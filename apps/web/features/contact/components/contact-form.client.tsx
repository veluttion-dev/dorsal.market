'use client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useTranslations } from 'next-intl';
import { type FormEvent, useState } from 'react';

const MIN_MESSAGE_LENGTH = 20;

/** Usa el mismo envío que el botón «¡Ayúdanos a mejorar!». */
export function ContactForm() {
  const t = useTranslations('contact');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (message.trim().length < MIN_MESSAGE_LENGTH) {
      setError(t('too_short'));
      return;
    }
    setError('');
    setSending(true);
    try {
      const response = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          message: message.trim(),
          contactEmail: email.trim() || undefined,
          pageUrl: window.location.href,
        }),
      });
      if (!response.ok) {
        setError(t(response.status === 429 ? 'rate_limited' : 'failed'));
        return;
      }
      setSent(true);
    } catch {
      setError(t('failed'));
    } finally {
      setSending(false);
    }
  }

  if (sent) {
    return (
      <output className="block rounded-lg border-2 border-olive p-5 font-bold">{t('sent')}</output>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="space-y-1.5">
        <Label htmlFor="contact-email">{t('email')}</Label>
        <Input
          id="contact-email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="contact-message">{t('message')}</Label>
        <textarea
          id="contact-message"
          rows={6}
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          className="w-full rounded-md border border-border bg-bg-elevated px-3 py-2 text-sm"
        />
      </div>
      {error ? (
        <p role="alert" className="text-sm text-red-500 dark:text-red-400">
          {error}
        </p>
      ) : null}
      <Button type="submit" size="lg" disabled={sending}>
        {sending ? t('sending') : t('send')}
      </Button>
    </form>
  );
}
