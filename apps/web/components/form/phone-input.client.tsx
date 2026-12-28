'use client';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import {
  AD,
  AR,
  AT,
  BE,
  BG,
  BO,
  BR,
  CA,
  CH,
  CL,
  CO,
  CR,
  CU,
  CZ,
  DE,
  DK,
  DO,
  EC,
  ES,
  FI,
  FR,
  GB,
  GR,
  GT,
  HN,
  IE,
  IT,
  LU,
  MA,
  MX,
  NI,
  NL,
  NO,
  PA,
  PE,
  PL,
  PT,
  PY,
  RO,
  SE,
  SV,
  UA,
  US,
  UY,
  VE,
} from 'country-flag-icons/react/3x2';
import { type CountryCode, getCountryCallingCode } from 'libphonenumber-js';
import { useLocale, useTranslations } from 'next-intl';
import { useState } from 'react';

const FLAGS = {
  ES,
  AD,
  PT,
  FR,
  IT,
  DE,
  GB,
  IE,
  NL,
  BE,
  LU,
  CH,
  AT,
  DK,
  SE,
  NO,
  FI,
  PL,
  CZ,
  RO,
  BG,
  GR,
  UA,
  MA,
  US,
  CA,
  MX,
  AR,
  CO,
  CL,
  PE,
  VE,
  EC,
  UY,
  PY,
  BO,
  BR,
  CR,
  CU,
  DO,
  GT,
  HN,
  NI,
  PA,
  SV,
};
type Country = keyof typeof FLAGS;
const COUNTRIES = Object.keys(FLAGS) as Country[];
const DEFAULT_COUNTRY: Country = 'ES';
// Máximo de cifras de un número internacional (E.164).
const MAX_DIGITS = 15;

const dialCode = (country: Country) => getCountryCallingCode(country as CountryCode);

/** Separa `+34600…` en país y número. Con prefijos compartidos (+1) gana el país ya elegido. */
function split(value: string, selected: Country): { country: Country; national: string } {
  const digits = value.replace(/\D/g, '');
  if (!value.trim().startsWith('+')) return { country: selected, national: digits };
  const matches = [selected, ...COUNTRIES].filter((c) => digits.startsWith(dialCode(c)));
  const country = matches[0];
  return country
    ? { country, national: digits.slice(dialCode(country).length) }
    : { country: selected, national: digits };
}

/**
 * Teléfono con selector de prefijo y bandera. El valor es el número completo (`+34600123456`), o `''`
 * si no se ha escrito nada. Solo admite cifras.
 */
export function PhoneInput({
  id,
  value,
  onChange,
  onBlur,
  className,
  'aria-label': ariaLabel,
  'aria-invalid': ariaInvalid,
  'aria-describedby': ariaDescribedBy,
}: {
  id: string;
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  className?: string;
  'aria-label'?: string;
  'aria-invalid'?: 'true' | undefined;
  'aria-describedby'?: string | undefined;
}) {
  const t = useTranslations('phone_input');
  const locale = useLocale();
  const [selected, setSelected] = useState<Country>(DEFAULT_COUNTRY);
  const { country, national } = split(value, selected);
  const Flag = FLAGS[country];
  const names = new Intl.DisplayNames([locale], { type: 'region' });

  const emit = (next: Country, digits: string) => {
    const trimmed = digits.slice(0, MAX_DIGITS - dialCode(next).length);
    onChange(trimmed ? `+${dialCode(next)}${trimmed}` : '');
  };

  return (
    <div className={cn('flex gap-2', className)}>
      <div className="relative flex shrink-0 items-center gap-2 rounded-md border border-border bg-bg-elevated px-2 text-sm focus-within:ring-2 focus-within:ring-coral">
        <Flag aria-hidden="true" className="h-4 w-6 rounded-sm" />
        <span aria-hidden="true">+{dialCode(country)}</span>
        {/* El desplegable va encima, transparente: se ve la bandera y se usa el selector del sistema. */}
        <select
          aria-label={t('country')}
          value={country}
          onChange={(event) => {
            const next = event.target.value as Country;
            setSelected(next);
            emit(next, national);
          }}
          className="absolute inset-0 cursor-pointer opacity-0"
        >
          {COUNTRIES.map((code) => (
            <option key={code} value={code} className="bg-bg-card text-text-primary">
              {names.of(code)} (+{dialCode(code)})
            </option>
          ))}
        </select>
      </div>
      <Input
        id={id}
        type="tel"
        inputMode="numeric"
        autoComplete="tel-national"
        value={national}
        aria-label={ariaLabel}
        aria-invalid={ariaInvalid}
        aria-describedby={ariaDescribedBy}
        onBlur={onBlur}
        onChange={(event) => {
          const raw = event.target.value;
          // Un número pegado con su prefijo manda sobre el país elegido.
          if (raw.trim().startsWith('+')) {
            const pasted = split(raw, country);
            setSelected(pasted.country);
            emit(pasted.country, pasted.national);
          } else {
            setSelected(country);
            emit(country, raw.replace(/\D/g, ''));
          }
        }}
      />
    </div>
  );
}
