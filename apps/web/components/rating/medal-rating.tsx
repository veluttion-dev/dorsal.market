import { cn } from '@/lib/utils';
import { Medal } from 'lucide-react';

const MEDALS = [1, 2, 3, 4, 5] as const;

/** Valoración de un perfil en medallas (1-5), como el podio de una carrera. Solo lectura. */
export function MedalRating({
  value,
  label,
  size = 'md',
  className,
}: {
  /** Media de 0 a 5; `null` si todavía no tiene valoraciones. */
  value: number | null;
  /** Texto para lectores de pantalla, ya traducido. */
  label: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}) {
  const filled = value === null ? 0 : Math.round(value);
  const iconSize = size === 'lg' ? 'size-6' : size === 'md' ? 'size-5' : 'size-4';

  return (
    <span
      role="img"
      aria-label={label}
      className={cn('inline-flex items-center gap-0.5', className)}
    >
      {MEDALS.map((medal) => (
        <Medal
          key={medal}
          aria-hidden="true"
          className={cn(
            iconSize,
            medal <= filled ? 'fill-coral text-ink' : 'fill-transparent text-text-muted',
          )}
          strokeWidth={medal <= filled ? 2 : 1.5}
        />
      ))}
    </span>
  );
}

/** Formatea la media con una coma o un punto decimal según el idioma. */
export function formatRating(value: number, locale: string) {
  return new Intl.NumberFormat(locale, {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  }).format(value);
}
