'use client';
import { Button } from '@/components/ui/button';
import { Paperclip } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useRef } from 'react';
import { toast } from 'sonner';

/**
 * Selector de archivos con texto traducido (el control nativo lo pinta el navegador en su idioma).
 * El filtro por tipo es una ayuda: quien valida el contenido es el back.
 */
export function FilePicker({
  id,
  types,
  files,
  onChange,
  max = 1,
}: {
  id: string;
  types: readonly string[];
  files: File[];
  onChange: (files: File[]) => void;
  max?: number;
}) {
  const t = useTranslations('file_picker');
  const ref = useRef<HTMLInputElement>(null);

  return (
    <div className="space-y-2">
      <input
        ref={ref}
        id={id}
        type="file"
        multiple={max > 1}
        accept={types.join(',')}
        aria-label={t('choose')}
        tabIndex={-1}
        className="sr-only"
        onChange={(event) => {
          const picked = Array.from(event.currentTarget.files ?? []);
          const allowed = picked.filter((file) => types.includes(file.type));
          if (allowed.length < picked.length) toast.error(t('rejected'));
          onChange(allowed.slice(0, max));
          // Permite volver a elegir el mismo archivo.
          event.currentTarget.value = '';
        }}
      />
      <Button type="button" variant="outline" onClick={() => ref.current?.click()}>
        <Paperclip />
        {t('choose')}
      </Button>
      <p className="text-sm text-text-secondary" aria-live="polite">
        {files.length ? files.map((file) => file.name).join(', ') : t('none')}
      </p>
    </div>
  );
}
