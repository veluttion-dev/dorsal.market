'use client';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { countryOptions } from '@/features/dorsals/lib/countries';
import { passportParts } from '@dorsal/schemas';
import { useLocale, useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';

const SELECT_CLASS =
  'h-11 sm:h-10 w-full rounded-md border border-border bg-bg-elevated px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral';

/**
 * Documento de identidad: DNI o NIE tal cual; pasaporte con su país (`FR:12AB34567`). El tipo se
 * deduce del propio valor, así el formulario sigue guardando una sola cadena.
 */
export function DocumentField({
  value,
  onChange,
  onBlur,
  error,
}: {
  value: string;
  onChange: (value: string) => void;
  onBlur: () => void;
  error: string | undefined;
}) {
  const t = useTranslations('document');
  const locale = useLocale();
  const passport = passportParts(value);
  // Node y el navegador no siempre nombran igual un país: la lista se carga ya en el navegador.
  const [countries, setCountries] = useState<{ code: string; name: string }[]>([]);
  useEffect(() => setCountries(countryOptions(locale)), [locale]);

  return (
    <div className="space-y-1.5">
      <Label htmlFor="dni">
        {t('label')}
        <span aria-hidden="true"> *</span>
      </Label>
      <select
        aria-label={t('type')}
        className={SELECT_CLASS}
        value={passport ? 'passport' : 'dni'}
        onChange={(event) => onChange(event.target.value === 'passport' ? ':' : '')}
      >
        <option value="dni">{t('dni')}</option>
        <option value="passport">{t('passport')}</option>
      </select>
      {passport ? (
        <select
          aria-label={t('country')}
          className={SELECT_CLASS}
          value={passport.country}
          onChange={(event) => onChange(`${event.target.value}:${passport.number}`)}
          onBlur={onBlur}
        >
          <option value="">{t('country')}</option>
          {passport.country && !countries.some((c) => c.code === passport.country) ? (
            <option value={passport.country}>{passport.country}</option>
          ) : null}
          {countries.map((country) => (
            <option key={country.code} value={country.code}>
              {country.name}
            </option>
          ))}
        </select>
      ) : null}
      <Input
        id="dni"
        aria-label={t('label')}
        placeholder={passport ? t('passport_number') : '12345678Z / X1234567L'}
        autoCapitalize="characters"
        value={passport ? passport.number : value}
        onChange={(event) => {
          const number = event.target.value.toUpperCase().replace(/[\s.:-]/g, '');
          onChange(passport ? `${passport.country}:${number}` : number);
        }}
        onBlur={onBlur}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={error ? 'dni-error' : undefined}
      />
      {error && (
        <p id="dni-error" role="alert" className="text-sm text-red-500 dark:text-red-400">
          {error}
        </p>
      )}
    </div>
  );
}
