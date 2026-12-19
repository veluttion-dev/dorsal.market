import { distanceStyle } from '@/features/dorsals/lib/distance-colors';
import { cn } from '@/lib/utils';
import type { Distance } from '@dorsal/schemas';
import type { HTMLAttributes, ReactNode } from 'react';

const PINS = ['left-3 top-3', 'right-3 top-3', 'left-3 bottom-3', 'right-3 bottom-3'];

/** El dorsal de papel: banda roja arriba y contorno negro, como el logo, agujeros en las esquinas. */
export function Bib({
  band,
  children,
  className,
  bandAs: Band = 'h3',
  distance,
  ...props
}: HTMLAttributes<HTMLElement> & {
  band: ReactNode;
  bandAs?: 'h3' | 'p';
  /** Pinta la banda con el color de la distancia; sin ella queda en rojo KMBIO. */
  distance?: Distance | undefined;
}) {
  return (
    <article
      className={cn(
        'relative overflow-hidden rounded-lg border-2 border-ink bg-paper text-ink shadow-card',
        className,
      )}
      {...props}
    >
      {PINS.map((position) => (
        <span
          key={position}
          aria-hidden="true"
          className={cn(
            'absolute size-3 rounded-full bg-bg-primary ring-[3px] ring-[#cfcfcb]',
            position,
          )}
        />
      ))}
      <Band
        className={cn(
          'flex min-h-16 items-center justify-center px-9 py-2 text-center font-mono text-sm font-bold leading-tight',
          !distance && 'bg-coral',
        )}
        style={distance ? distanceStyle(distance) : undefined}
      >
        <span className="line-clamp-2">{band}</span>
      </Band>
      {children}
    </article>
  );
}
