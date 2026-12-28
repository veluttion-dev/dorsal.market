import { cn } from '@/lib/utils';

/** Logotipo horizontal de Kmbio (kmbio-brand/logos): negro en tema claro y blanco en oscuro. */
export function Wordmark({ className }: { className?: string }) {
  return (
    <picture>
      <source
        srcSet="/brand/kmbio-logo-horizontal-blanco.svg"
        media="(prefers-color-scheme: dark)"
      />
      <img
        src="/brand/kmbio-logo-horizontal-negro.svg"
        alt="Kmbio"
        width={234}
        height={64}
        className={cn('h-9 w-auto', className)}
      />
    </picture>
  );
}
