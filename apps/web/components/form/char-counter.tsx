import { cn } from '@/lib/utils';

/**
 * Contador de caracteres `x/mín–máx` (o `x/máx` sin mínimo). Se marca en rojo cuando
 * el texto escrito está fuera del rango. `count` debe ser la longitud que valida el back
 * (normalmente la del texto recortado).
 */
export function CharCounter({
  id,
  count,
  min,
  max,
  className,
}: {
  id?: string;
  count: number;
  min?: number;
  max: number;
  className?: string;
}) {
  // Vacío no se marca como error: el formulario explica el mínimo aparte.
  const outOfRange = (min !== undefined && count > 0 && count < min) || count > max;
  const range = min !== undefined ? `${min}–${max}` : `${max}`;

  return (
    <p
      id={id}
      aria-live="polite"
      className={cn(
        'text-right text-xs tabular-nums',
        outOfRange ? 'text-red-500 dark:text-red-400' : 'text-text-secondary',
        className,
      )}
    >
      {count}/{range}
    </p>
  );
}
