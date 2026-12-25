'use client';
import { Input } from '@/components/ui/input';
import { useTranslations } from 'next-intl';
import { useEffect, useRef } from 'react';

export interface PriceRangeValue {
  min?: number | undefined;
  max?: number | undefined;
}

export function PriceRange({
  min,
  max,
  onChange,
}: PriceRangeValue & { onChange: (next: PriceRangeValue) => void }) {
  const t = useTranslations('filters');
  const minRef = useRef<HTMLInputElement>(null);
  const maxRef = useRef<HTMLInputElement>(null);
  const initial = useRef({ min, max, onChange });

  // Lo escrito antes de hidratar no dispara `change`; los dos límites se recogen de una vez para
  // que uno no pise al otro. Ver `useTypedBeforeHydration`.
  useEffect(() => {
    const { min, max, onChange } = initial.current;
    const typedMin = minRef.current?.value ?? '';
    const typedMax = maxRef.current?.value ?? '';
    if (typedMin === String(min ?? '') && typedMax === String(max ?? '')) return;
    onChange({
      min: typedMin ? Number(typedMin) : undefined,
      max: typedMax ? Number(typedMax) : undefined,
    });
  }, []);

  return (
    <div className="flex items-center gap-2">
      <Input
        ref={minRef}
        type="number"
        min={0}
        placeholder={t('min_price')}
        value={min ?? ''}
        onChange={(e) =>
          onChange({ min: e.target.value ? Number(e.target.value) : undefined, max })
        }
      />
      <span className="text-text-muted">—</span>
      <Input
        ref={maxRef}
        type="number"
        min={0}
        placeholder={t('max_price')}
        value={max ?? ''}
        onChange={(e) =>
          onChange({ min, max: e.target.value ? Number(e.target.value) : undefined })
        }
      />
    </div>
  );
}
