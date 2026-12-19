'use client';
import { ShareOptions } from '@/components/dorsal/share-options.client';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Share2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

/** Botón de la ficha del dorsal: abre las opciones de compartir. */
export function ShareDorsal({
  dorsalId,
  race,
  distance,
  price,
}: {
  dorsalId: string;
  race: string;
  distance: string;
  price: string;
}) {
  const t = useTranslations('share');
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="min-h-11 shrink-0 gap-2 border-2 font-bold">
          <Share2 aria-hidden="true" />
          {t('button')}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90dvh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{t('title')}</DialogTitle>
          <DialogDescription>{t('description')}</DialogDescription>
        </DialogHeader>
        <ShareOptions
          dorsalId={dorsalId}
          race={race}
          distance={distance}
          price={price}
          active={open}
        />
      </DialogContent>
    </Dialog>
  );
}
