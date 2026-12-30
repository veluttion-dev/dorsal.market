import { useTranslations } from 'next-intl';
import Link from 'next/link';

/** Acceso a lo que otros dicen de la otra persona de la operación. */
export function CounterpartReviews({ userId, name }: { userId: string; name: string | null }) {
  const t = useTranslations('public_profile');
  return (
    <Link
      href={`/usuarios/${userId}`}
      className="inline-flex min-h-11 items-center text-sm font-bold underline underline-offset-4"
    >
      {t('see_user', { name: name ?? t('fallback') })}
    </Link>
  );
}
