'use client';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { useWithdrawListing } from '@/features/dorsals/hooks/use-withdraw-listing';
import { Trash2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';

/**
 * Borra un borrador o retira un anuncio. Pide confirmación y ofrece deshacer. La fila desaparece al
 * retirarlo, así que los avisos se lanzan con `mutateAsync` y no dependen de que siga montada.
 */
export function WithdrawListing({
  id,
  raceName,
  draft,
}: {
  id: string;
  raceName: string;
  draft: boolean;
}) {
  const t = useTranslations('listings.withdraw');
  const { withdraw, restore } = useWithdrawListing();
  const kind = draft ? 'draft' : 'published';

  async function undo() {
    try {
      await restore.mutateAsync({ id, publish: !draft });
      toast.success(t('restored'));
    } catch {
      toast.error(t('restore_error'));
    }
  }

  async function submit() {
    try {
      await withdraw.mutateAsync(id);
    } catch {
      toast.error(t('error'));
      return;
    }
    toast.success(t(`${kind}.done`), {
      duration: 10_000,
      action: { label: t('undo'), onClick: undo },
    });
  }

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button type="button" size="sm" variant="ghost" disabled={withdraw.isPending}>
          <Trash2 aria-hidden="true" />
          {t(`${kind}.action`)}
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t(`${kind}.title`)}</DialogTitle>
          <DialogDescription>{t(`${kind}.body`, { race: raceName })}</DialogDescription>
        </DialogHeader>
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <DialogClose asChild>
            <Button type="button" variant="outline">
              {t('cancel')}
            </Button>
          </DialogClose>
          <DialogClose asChild>
            <Button type="button" onClick={submit}>
              {t(`${kind}.action`)}
            </Button>
          </DialogClose>
        </div>
      </DialogContent>
    </Dialog>
  );
}
