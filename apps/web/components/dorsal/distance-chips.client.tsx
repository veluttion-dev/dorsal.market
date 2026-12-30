'use client';
import { ScrollRow } from '@/components/ui/scroll-row.client';
import { DISTANCE_TONE } from '@/features/dorsals/lib/distance-colors';
import { distanceLabel } from '@/features/dorsals/lib/distances';
import { cn } from '@/lib/utils';
import { Distance } from '@dorsal/schemas';
import { useTranslations } from 'next-intl';

const ALL = Distance.options;

/** Estilo común de las pastillas de filtro (distancias y orden). */
export const CHIP_CLASS =
  'min-h-11 flex-none rounded-full border-2 px-4 text-sm font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral';

/** Las pastillas de distancia, sueltas, para poder ponerlas en una fila con otras. */
export function DistanceChipItems({
  value,
  onChange,
}: {
  value: Distance[];
  onChange: (next: Distance[]) => void;
}) {
  const tDistance = useTranslations('distance');
  function toggle(d: Distance) {
    onChange(value.includes(d) ? value.filter((x) => x !== d) : [...value, d]);
  }
  return (
    <>
      {ALL.map((d) => {
        const active = value.includes(d);
        return (
          <button
            key={d}
            type="button"
            onClick={() => toggle(d)}
            aria-pressed={active}
            className={cn(
              CHIP_CLASS,
              'min-w-16 font-mono',
              active
                ? 'border-text-primary'
                : 'border-border text-text-secondary hover:border-border-hover',
            )}
            style={
              active
                ? { backgroundColor: DISTANCE_TONE[d].bg, color: DISTANCE_TONE[d].fg }
                : undefined
            }
          >
            <span
              aria-hidden="true"
              className="mr-2 inline-block size-2.5 rounded-full border border-border-hover align-middle"
              style={{ backgroundColor: DISTANCE_TONE[d].bg }}
            />
            {distanceLabel(d, tDistance)}
          </button>
        );
      })}
    </>
  );
}

export function DistanceChips({
  value,
  onChange,
}: {
  value: Distance[];
  onChange: (next: Distance[]) => void;
}) {
  const t = useTranslations('filters');
  return (
    <ScrollRow
      className="-mx-1 flex gap-2 p-1"
      previousLabel={t('scroll_previous')}
      nextLabel={t('scroll_next')}
    >
      <DistanceChipItems value={value} onChange={onChange} />
    </ScrollRow>
  );
}
