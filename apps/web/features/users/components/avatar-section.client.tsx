'use client';
import { PhotoEditor } from '@/components/form/photo-editor.client';
import { UserAvatar } from '@/components/layout/user-avatar';
import { Button } from '@/components/ui/button';
import { useApi } from '@/lib/api-client';
import type { UserProfile } from '@dorsal/schemas';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { useRef, useState } from 'react';
import { toast } from 'sonner';

// Se recorta y reduce antes de subir, así que el original puede ser más grande que el límite del back.
const MAX_INPUT_BYTES = 15 * 1024 * 1024;
const TYPES = ['image/jpeg', 'image/png', 'image/webp'];

/** Foto de perfil: elegir, encuadrar y quitar. */
export function AvatarSection({ user }: { user: UserProfile }) {
  const t = useTranslations('avatar');
  const api = useApi();
  const queryClient = useQueryClient();
  const input = useRef<HTMLInputElement>(null);
  const [editing, setEditing] = useState<File | null>(null);
  const save = useMutation({
    mutationFn: (file: File | null) =>
      file ? api.users.uploadAvatar(file) : api.users.removeAvatar(),
    onSuccess: (updated) => {
      queryClient.setQueryData(['users', 'me'], updated);
      void queryClient.invalidateQueries({ queryKey: ['users', 'public', updated.id] });
      toast.success(t('saved'));
    },
    onError: () => toast.error(t('error')),
  });

  function choose(file: File | undefined) {
    if (!file) return;
    if (!TYPES.includes(file.type) || file.size > MAX_INPUT_BYTES) {
      toast.error(t('rejected'));
      return;
    }
    setEditing(file);
  }

  const name = [user.first_name, user.last_name].filter(Boolean).join(' ');

  return (
    <section
      aria-labelledby="avatar-title"
      className="rounded-lg border border-border bg-bg-card p-5"
    >
      <h2 id="avatar-title" className="text-sm font-semibold">
        {t('title')}
      </h2>
      <p className="mt-1 text-sm text-text-secondary">{t('hint')}</p>
      <input
        ref={input}
        type="file"
        accept={TYPES.join(',')}
        aria-label={t('choose')}
        className="sr-only"
        tabIndex={-1}
        onChange={(event) => {
          choose(event.target.files?.[0]);
          // Permite volver a elegir el mismo archivo.
          event.target.value = '';
        }}
      />
      {editing ? (
        <div className="mt-4">
          <PhotoEditor
            avatar
            file={editing}
            onCancel={() => setEditing(null)}
            onConfirm={(cropped) => {
              setEditing(null);
              save.mutate(cropped);
            }}
          />
        </div>
      ) : (
        <div className="mt-4 flex flex-wrap items-center gap-4">
          <UserAvatar
            user={{ name, email: user.email, image: user.avatar_url ?? null }}
            className="h-20 w-20 text-xl"
          />
          <Button
            type="button"
            variant="outline"
            disabled={save.isPending}
            onClick={() => input.current?.click()}
          >
            {user.avatar_url ? t('change') : t('choose')}
          </Button>
          {user.avatar_url ? (
            <Button
              type="button"
              variant="ghost"
              disabled={save.isPending}
              onClick={() => save.mutate(null)}
            >
              {t('remove')}
            </Button>
          ) : null}
        </div>
      )}
    </section>
  );
}
