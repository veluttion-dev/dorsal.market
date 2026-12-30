'use client';
import { cn } from '@/lib/utils';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { type ReactNode, useCallback, useEffect, useRef, useState } from 'react';

const ARROW_CLASS =
  'absolute inset-y-0 z-10 flex w-9 items-center justify-center bg-bg-primary text-text-primary';

/**
 * Fila que se desliza en horizontal, con flechas en los lados donde queda contenido: sin ellas no
 * se ve que hay más. `activeKey` deja a la vista el elemento con `aria-current` cuando cambia.
 */
export function ScrollRow({
  children,
  className,
  previousLabel,
  nextLabel,
  activeKey,
}: {
  children: ReactNode;
  className?: string;
  previousLabel: string;
  nextLabel: string;
  activeKey?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ left: false, right: false });

  const measure = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    const left = el.scrollLeft > 1;
    const right = el.scrollLeft + el.clientWidth < el.scrollWidth - 1;
    setEdges((prev) => (prev.left === left && prev.right === right ? prev : { left, right }));
  }, []);

  // biome-ignore lint/correctness/useExhaustiveDependencies: `activeKey` marca el cambio de elemento.
  useEffect(() => {
    const el = ref.current;
    const active = el?.querySelector<HTMLElement>('[aria-current="page"]');
    if (el && active) el.scrollLeft = active.offsetLeft - (el.clientWidth - active.clientWidth) / 2;
    measure();
  }, [activeKey, measure]);

  useEffect(() => {
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [measure]);

  const move = (direction: -1 | 1) =>
    ref.current?.scrollBy({ left: direction * ref.current.clientWidth * 0.7, behavior: 'smooth' });

  return (
    <div className="relative">
      {edges.left && (
        <button
          type="button"
          aria-label={previousLabel}
          onClick={() => move(-1)}
          className={cn(ARROW_CLASS, '-left-2 border-r border-border')}
        >
          <ChevronLeft aria-hidden="true" className="size-5" />
        </button>
      )}
      <div ref={ref} onScroll={measure} className={cn('overflow-x-auto', className)}>
        {children}
      </div>
      {edges.right && (
        <button
          type="button"
          aria-label={nextLabel}
          onClick={() => move(1)}
          className={cn(ARROW_CLASS, '-right-2 border-l border-border')}
        >
          <ChevronRight aria-hidden="true" className="size-5" />
        </button>
      )}
    </div>
  );
}
