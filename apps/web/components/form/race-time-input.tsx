import { Input } from '@/components/ui/input';
import type { ComponentProps } from 'react';

/** Deja solo cifras y pone los `:` de `HH:MM:SS` según se escribe. */
export function formatRaceTime(raw: string): string {
  return (
    raw
      .replace(/\D/g, '')
      .slice(0, 6)
      .match(/\d{1,2}/g) ?? []
  ).join(':');
}

export function RaceTimeInput({
  onValueChange,
  ...props
}: Omit<ComponentProps<typeof Input>, 'onChange'> & { onValueChange: (value: string) => void }) {
  return (
    <Input
      inputMode="numeric"
      placeholder="HH:MM:SS"
      maxLength={8}
      {...props}
      onChange={(event) => onValueChange(formatRaceTime(event.target.value))}
    />
  );
}
