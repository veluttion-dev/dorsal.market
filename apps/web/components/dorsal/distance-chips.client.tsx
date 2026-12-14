'use client';
import { distanceLabel } from '@/features/dorsals/lib/distances';
import { cn } from '@/lib/utils';
import { Distance } from '@dorsal/schemas';
import { useTranslations } from 'next-intl';

const ALL = Distance.options;

export function DistanceChips({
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
    <div className="-mx-1 flex gap-2 overflow-x-auto p-1">
      {ALL.map((d) => {
        const active = value.includes(d);
        return (
          <button
            key={d}
            type="button"
            onClick={() => toggle(d)}
            aria-pressed={active}
            className={cn(
              'min-h-11 min-w-16 flex-none rounded-full border-2 px-4 font-mono text-sm font-bold transition',
              active
                ? 'border-coral bg-coral text-on-coral'
                : 'border-border text-text-secondary hover:border-border-hover',
            )}
          >
            {distanceLabel(d, tDistance)}
          </button>
        );
      })}
    </div>
  );
}
