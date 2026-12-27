'use client';
import { PhotoEditor } from '@/components/form/photo-editor.client';
import { usePresignPhoto } from '@/features/dorsals/hooks/use-presign-photo';
import { cn } from '@/lib/utils';
import { Crop, Image as ImageIcon, Upload, X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { toast } from 'sonner';

// Limite de `POST /api/v1/dorsals/photos` en el back.
const MAX_PHOTO_BYTES = 4 * 1024 * 1024;

export function PhotoUpload({
  value,
  onChange,
}: {
  value: string | null;
  onChange: (url: string | null) => void;
}) {
  const t = useTranslations('photo_upload');
  const [preview, setPreview] = useState<string | null>(value);
  const objectUrlRef = useRef<string | null>(null);
  const presign = usePresignPhoto();
  // El archivo elegido se conserva para poder volver a encuadrarlo sin perder calidad.
  const [original, setOriginal] = useState<File | null>(null);
  const [editing, setEditing] = useState<File | null>(null);

  const setPreviewUrl = useCallback((next: string | null) => {
    if (objectUrlRef.current && objectUrlRef.current !== next) {
      URL.revokeObjectURL(objectUrlRef.current);
    }
    objectUrlRef.current = next?.startsWith('blob:') ? next : null;
    setPreview(next);
  }, []);

  useEffect(() => {
    return () => {
      if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
    };
  }, []);

  const onDrop = useCallback((accepted: File[]) => {
    const file = accepted[0];
    if (file) setEditing(file);
  }, []);

  function upload(cropped: File) {
    setOriginal(editing);
    setEditing(null);
    presign.mutate(cropped, {
      onSuccess: ({ finalUrl, previewUrl }) => {
        setPreviewUrl(previewUrl);
        onChange(finalUrl);
      },
    });
  }

  const { getRootProps, getInputProps, isDragActive, open } = useDropzone({
    onDrop,
    onDropRejected: () => toast.error(t('rejected')),
    accept: {
      'image/jpeg': ['.jpg', '.jpeg'],
      'image/png': ['.png'],
      'image/webp': ['.webp'],
    },
    maxSize: MAX_PHOTO_BYTES,
    multiple: false,
    noClick: true,
  });

  return (
    <div className="space-y-2">
      <input {...getInputProps({ 'aria-label': preview ? t('change_aria') : t('drop_hint') })} />
      {editing ? (
        <PhotoEditor file={editing} onConfirm={upload} onCancel={() => setEditing(null)} />
      ) : preview ? (
        <div
          {...getRootProps({
            tabIndex: -1,
            className:
              'relative aspect-[4/3] overflow-hidden rounded-lg border border-border bg-bg-elevated',
          })}
        >
          <img src={preview} alt={t('preview_alt')} className="h-full w-full object-cover" />
          <button
            type="button"
            onClick={open}
            className="absolute left-2 top-2 inline-flex items-center rounded-full bg-bg-primary/80 p-1.5 text-text-primary hover:bg-bg-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral focus-visible:ring-offset-2 focus-visible:ring-offset-bg-primary"
            aria-label={t('change_aria')}
          >
            <Upload className="h-4 w-4" />
          </button>
          {original ? (
            <button
              type="button"
              onClick={() => setEditing(original)}
              className="absolute bottom-2 left-2 inline-flex min-h-11 items-center gap-1.5 rounded-full bg-bg-primary/80 px-4 text-sm font-medium text-text-primary hover:bg-bg-primary"
            >
              <Crop aria-hidden="true" className="h-4 w-4" />
              {t('adjust')}
            </button>
          ) : null}
          <button
            type="button"
            onClick={() => {
              setPreviewUrl(null);
              setOriginal(null);
              onChange(null);
            }}
            className="absolute right-2 top-2 rounded-full bg-bg-primary/80 p-1.5 text-text-primary hover:bg-bg-primary"
            aria-label={t('remove_aria')}
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ) : (
        <button
          {...getRootProps({
            onClick: open,
            role: 'button',
            className: cn(
              'flex aspect-[4/3] cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-border bg-bg-elevated text-text-secondary transition',
              isDragActive && 'border-coral bg-coral-subtle text-accent',
            ),
          })}
          type="button"
        >
          {presign.isPending ? (
            <p>{t('uploading')}</p>
          ) : (
            <>
              <ImageIcon className="h-10 w-10" />
              <p className="text-sm font-medium">
                <Upload className="-mt-1 mr-1 inline h-3.5 w-3.5" />
                {t('drop_hint')}
              </p>
              <p className="text-xs">{t('file_types')}</p>
            </>
          )}
        </button>
      )}
      {presign.isError && (
        <p className="text-sm text-red-500 dark:text-red-400">{t('upload_error')}</p>
      )}
    </div>
  );
}
