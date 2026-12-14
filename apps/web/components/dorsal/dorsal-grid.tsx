'use client';
import type { DorsalSummary } from '@dorsal/schemas';
import { DorsalCard } from './dorsal-card';

export function DorsalGrid({ items }: { items: DorsalSummary[] }) {
  return (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,17rem),1fr))] gap-5">
      {items.map((d) => (
        <DorsalCard key={d.id} dorsal={d} />
      ))}
    </div>
  );
}
