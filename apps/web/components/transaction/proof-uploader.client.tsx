'use client';
import { FilePicker } from '@/components/form/file-picker.client';
import { Button } from '@/components/ui/button';
import { useSubmitProof } from '@/features/transactions/hooks/use-submit-proof';
import { Loader2, Upload } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { toast } from 'sonner';

const PROOF_TYPES = ['image/png', 'image/jpeg', 'image/webp', 'application/pdf'] as const;

export function ProofUploader({ transactionId }: { transactionId: string }) {
  const t = useTranslations('proof');
  const submitProof = useSubmitProof(transactionId);
  const [file, setFile] = useState<File | null>(null);

  async function submit() {
    if (!file) return;
    await submitProof.mutateAsync(file);
    toast.success(t('sent_toast'));
    setFile(null);
  }

  return (
    <div className="space-y-3">
      <FilePicker
        id="transfer-proof"
        types={PROOF_TYPES}
        files={file ? [file] : []}
        onChange={(files) => setFile(files[0] ?? null)}
      />
      <Button
        type="button"
        variant="outline"
        disabled={!file || submitProof.isPending}
        onClick={submit}
      >
        {submitProof.isPending ? <Loader2 className="animate-spin" /> : <Upload />}
        {t('upload')}
      </Button>
    </div>
  );
}
