import { cn } from '@/lib/utils';

/** Dorsal dibujado: papel, banda coral y los cuatro agujeros de los imperdibles. */
export function BrandMark({ className }: { className?: string }) {
  return (
    <svg className={cn('h-8 w-auto flex-none', className)} viewBox="0 0 48 36" aria-hidden="true">
      <rect
        x="1"
        y="1"
        width="46"
        height="34"
        rx="5"
        fill="#f4f2ec"
        stroke="#141210"
        strokeWidth="1.5"
      />
      <path d="M1.8 11V6a4.2 4.2 0 0 1 4.2-4.2h36A4.2 4.2 0 0 1 46.2 6v5z" fill="#e8552d" />
      <g fill="#141210">
        <circle cx="6.5" cy="6.5" r="2" />
        <circle cx="41.5" cy="6.5" r="2" />
        <circle cx="6.5" cy="30" r="2" />
        <circle cx="41.5" cy="30" r="2" />
      </g>
      {/* «42» trazado: un <text> dependeria de la fuente cargada. */}
      <path
        d="M19.5 14.5 13.5 23.5h10M20 15v12.5M26.5 17.5c.5-4 8-4 8 0 0 3-4 5-8 10h8"
        fill="none"
        stroke="#141210"
        strokeWidth="3.400"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Wordmark({ className }: { className?: string }) {
  return (
    <span
      className={cn('inline-flex items-center gap-2 font-mono font-bold tracking-tight', className)}
    >
      <BrandMark />
      <span>
        dorsal<span className="text-accent">.</span>market
      </span>
    </span>
  );
}
