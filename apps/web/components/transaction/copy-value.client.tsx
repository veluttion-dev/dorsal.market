'use client';
import { Check, Copy } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { toast } from 'sonner';

/** Un dato que hay que pasar a otro sitio: se copia con un toque y el icono lo confirma. */
export function CopyValue({ value, label }: { value: string; label: string }) {
  const t = useTranslations('copy');
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      toast.error(t('failed'));
      return;
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <span className="flex items-center gap-1">
      <span className="min-w-0 break-all">{value}</span>
      <button
        type="button"
        onClick={copy}
        aria-label={t(copied ? 'copied' : 'copy', { label })}
        className="inline-flex size-11 shrink-0 items-center justify-center rounded-md text-text-secondary hover:bg-bg-elevated hover:text-text-primary"
      >
        {copied ? (
          <Check className="size-4 text-green-600" aria-hidden="true" />
        ) : (
          <Copy className="size-4" aria-hidden="true" />
        )}
      </button>
    </span>
  );
}
