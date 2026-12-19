'use client';
import { ShareOptions } from '@/components/dorsal/share-options.client';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { PartyPopper } from 'lucide-react';
import { useTranslations } from 'next-intl';

export type PublishedDorsal = {
  id: string;
  race: string;
  distance: string;
  price: string;
};

/**
 * Se abre al terminar de publicar: cuantos más corredores lo vean, antes se vende.
 * Cerrar el modal, por cualquier vía, lleva a la ficha del dorsal.
 */
export function SharePublishedDialog({
  dorsal,
  onClose,
}: {
  dorsal: PublishedDorsal | null;
  onClose: () => void;
}) {
  const t = useTranslations('share');

  return (
    <Dialog
      open={dorsal !== null}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent className="max-h-[90dvh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 font-brand text-3xl uppercase">
            <PartyPopper aria-hidden="true" className="size-7 text-accent" />
            {t('published_title')}
          </DialogTitle>
          <DialogDescription>{t('published_description')}</DialogDescription>
        </DialogHeader>
        {dorsal ? (
          <ShareOptions
            dorsalId={dorsal.id}
            race={dorsal.race}
            distance={dorsal.distance}
            price={dorsal.price}
          />
        ) : null}
        <Button type="button" variant="outline" onClick={onClose} className="min-h-11 w-full">
          {t('published_skip')}
        </Button>
      </DialogContent>
    </Dialog>
  );
}
