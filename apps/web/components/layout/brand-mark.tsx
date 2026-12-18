import { cn } from '@/lib/utils';

/** Marca KMBIO: el dorsal reducido a lo esencial, rojo con los cuatro imperdibles. */
export function BrandMark({ className }: { className?: string }) {
  return (
    <svg className={cn('h-6 w-auto flex-none', className)} viewBox="0 0 48 34" aria-hidden="true">
      <rect width="48" height="34" rx="6" fill="#e63b2e" />
      <g fill="#111111">
        <circle cx="7" cy="7" r="2.4" />
        <circle cx="41" cy="7" r="2.4" />
        <circle cx="7" cy="27" r="2.4" />
        <circle cx="41" cy="27" r="2.4" />
      </g>
    </svg>
  );
}

/** Logotipo: marca + «KMBIO» en Barlow Condensed ExtraBold. */
export function Wordmark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-2 font-brand text-3xl font-extrabold uppercase leading-none tracking-wide',
        className,
      )}
    >
      <BrandMark className="h-[0.8em]" />
      <span>KMBIO</span>
    </span>
  );
}
