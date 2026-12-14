import { cn } from '@/lib/utils';
import type { IncludedItems } from '@dorsal/schemas';
import { useTranslations } from 'next-intl';
import type { ReactNode } from 'react';

// Cada icono se mueve como el objeto: el chip parpadea, la medalla oscila…
const ICONS: Record<keyof IncludedItems, { motion: string; shape: ReactNode }> = {
  chip: {
    motion: 'item-blink',
    shape: (
      <>
        <rect x="4" y="7" width="16" height="10" rx="2" />
        <path d="M8 10h4v4H8z" />
        <path className="item-part" d="M15 10v4M17.5 10v4" />
      </>
    ),
  },
  shirt: {
    motion: 'item-swing',
    shape: <path d="M8 4 3 7l2 4 2-1v10h10V10l2 1 2-4-5-3c-1 3-7 3-8 0z" />,
  },
  bag: { motion: 'item-bounce', shape: <path d="M6 8h12l2 13H4zM9 8V6a3 3 0 0 1 6 0v2" /> },
  medal: {
    motion: 'item-swing',
    shape: (
      <>
        <path d="M7 3l5 8 5-8" />
        <circle cx="12" cy="16" r="5" />
      </>
    ),
  },
  refreshments: {
    motion: 'item-liquid',
    shape: (
      <>
        <path d="M10 2h4v4l2 3v12a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1V9l2-3z" />
        <path className="item-part" d="M8 13h8" />
      </>
    ),
  },
};

export function IncludedIcons({ items }: { items: IncludedItems }) {
  const t = useTranslations('included_items');
  return (
    <ul className="flex flex-wrap gap-x-5 gap-y-4">
      {(Object.keys(ICONS) as Array<keyof IncludedItems>).map((key) => (
        <li
          key={key}
          className={cn(
            'flex w-24 flex-col items-center gap-2 text-center font-mono text-xs',
            items[key] ? ICONS[key].motion : 'text-text-muted line-through',
          )}
        >
          <svg
            viewBox="0 0 24 24"
            aria-hidden="true"
            className={cn(
              'size-11 fill-none stroke-current stroke-[1.6] [stroke-linecap:round] [stroke-linejoin:round]',
              !items[key] && 'opacity-50',
            )}
          >
            {ICONS[key].shape}
          </svg>
          <span>{t(key)}</span>
          {items[key] ? null : <span className="sr-only">{t('not_included')}</span>}
        </li>
      ))}
    </ul>
  );
}
