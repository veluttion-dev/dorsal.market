'use client';
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Maximize2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import Image from 'next/image';

/** La foto del dorsal en la ficha; al tocarla se ve entera a pantalla completa. */
export function PhotoZoom({ src, alt }: { src: string; alt: string }) {
  const t = useTranslations('dorsals');
  return (
    <Dialog>
      <DialogTrigger
        aria-label={t('photo_enlarge')}
        className="relative block aspect-[4/3] w-full overflow-hidden rounded-lg border-2 border-dashed border-border bg-bg-elevated"
      >
        <Image
          src={src}
          alt={alt}
          fill
          sizes="(min-width: 1024px) 50vw, 100vw"
          className="object-contain"
          priority
        />
        <span className="absolute bottom-2 right-2 rounded-md bg-ink/80 p-2 text-paper">
          <Maximize2 className="size-5" aria-hidden="true" />
        </span>
      </DialogTrigger>
      <DialogContent className="max-w-4xl p-4">
        <DialogTitle className="pr-8 text-base">{alt}</DialogTitle>
        <div className="relative h-[75dvh]">
          <Image src={src} alt={alt} fill sizes="100vw" className="object-contain" />
        </div>
      </DialogContent>
    </Dialog>
  );
}
