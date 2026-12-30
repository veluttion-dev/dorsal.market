'use client';
import { Button } from '@/components/ui/button';
import {
  AVATAR_WIDTH,
  type CropArea,
  PHOTO_ASPECT,
  cropImage,
} from '@/features/dorsals/lib/crop-image';
import { cn } from '@/lib/utils';
import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';
import Cropper from 'react-easy-crop';
import 'react-easy-crop/react-easy-crop.css';
import { toast } from 'sonner';

const MAX_ZOOM = 4;

/** Encuadre de la foto antes de subirla: arrastrar para moverla y deslizador para acercarla. */
export function PhotoEditor({
  file,
  onConfirm,
  onCancel,
  avatar = false,
}: {
  file: File;
  onConfirm: (cropped: File) => void;
  onCancel: () => void;
  /** Recorte cuadrado con guía redonda, para la foto de perfil. */
  avatar?: boolean;
}) {
  const t = useTranslations('photo_upload');
  const [url, setUrl] = useState<string>();
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [area, setArea] = useState<CropArea | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const next = URL.createObjectURL(file);
    setUrl(next);
    return () => URL.revokeObjectURL(next);
  }, [file]);

  async function confirm() {
    if (!area) return;
    setSaving(true);
    try {
      onConfirm(await cropImage(file, area, avatar ? AVATAR_WIDTH : undefined));
    } catch {
      toast.error(t('crop_error'));
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-xl space-y-3">
      <div
        className={cn(
          'relative overflow-hidden rounded-lg border border-border bg-ink',
          avatar ? 'mx-auto aspect-square max-w-xs' : 'aspect-[4/3]',
        )}
      >
        {url ? (
          <Cropper
            image={url}
            crop={crop}
            zoom={zoom}
            maxZoom={MAX_ZOOM}
            aspect={avatar ? 1 : PHOTO_ASPECT}
            cropShape={avatar ? 'round' : 'rect'}
            // El marco ocupa todo el editor también con fotos verticales.
            objectFit="cover"
            onCropChange={setCrop}
            onZoomChange={setZoom}
            onCropComplete={(_percentages, pixels) => setArea(pixels)}
          />
        ) : null}
      </div>
      <p className="text-sm text-text-secondary">{t('adjust_hint')}</p>
      <label className="flex items-center gap-3 text-sm font-medium">
        {t('zoom')}
        <input
          type="range"
          min={1}
          max={MAX_ZOOM}
          step={0.05}
          value={zoom}
          onChange={(event) => setZoom(Number(event.target.value))}
          className="min-h-11 flex-1 accent-coral"
        />
      </label>
      <div className="flex flex-wrap justify-end gap-3">
        <Button type="button" variant="ghost" onClick={onCancel}>
          {t('cancel')}
        </Button>
        <Button type="button" disabled={!area || saving} onClick={() => void confirm()}>
          {t('use_photo')}
        </Button>
      </div>
    </div>
  );
}
