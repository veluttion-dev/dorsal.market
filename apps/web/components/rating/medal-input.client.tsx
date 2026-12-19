'use client';
import { cn } from '@/lib/utils';
import { Medal } from 'lucide-react';
import { useTranslations } from 'next-intl';

const VALUES = [1, 2, 3, 4, 5] as const;

/** Elegir de 1 a 5 medallas. Pulsar la medalla ya elegida no la quita: siempre hay una nota. */
export function MedalInput({
  value,
  onChange,
  className,
}: {
  value: number;
  onChange: (value: number) => void;
  className?: string | undefined;
}) {
  const t = useTranslations('review');

  return (
    <div className={cn('space-y-2', className)}>
      <div className="flex gap-1.5">
        {VALUES.map((medal) => (
          <button
            key={medal}
            type="button"
            aria-pressed={value === medal}
            onClick={() => onChange(medal)}
            className="grid size-12 place-items-center rounded-lg transition hover:bg-bg-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral"
          >
            <Medal
              aria-hidden="true"
              className={cn(
                'size-9 transition-transform',
                medal <= value ? 'fill-coral text-ink' : 'fill-transparent text-text-muted',
                medal === value && 'scale-110',
              )}
            />
            <span className="sr-only">{medal}</span>
          </button>
        ))}
      </div>
      <p aria-live="polite" className="font-mono text-sm font-bold">
        {t(`tier_${value}`)}
      </p>
    </div>
  );
}
