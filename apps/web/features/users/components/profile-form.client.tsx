'use client';
import { DocumentField } from '@/components/form/document-field.client';
import { FormSection } from '@/components/form/form-section';
import { PhoneInput } from '@/components/form/phone-input.client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { trackEvent } from '@/lib/track';
import { useUnsavedWarning } from '@/lib/use-unsaved-warning';
import { useValidationMessage } from '@/lib/use-validation-message';
import { ApiError } from '@dorsal/api-client';
import {
  IDENTITY_DOCUMENT_PATTERN,
  PHONE_NUMBER_MESSAGE,
  type PatchUserProfileInput,
  type UserProfile,
  isPhoneNumber,
} from '@dorsal/schemas';
import { Check, FileText, IdCard, Phone, Save } from 'lucide-react';
import { useTranslations } from 'next-intl';
import type { ComponentProps } from 'react';
import { useState } from 'react';

interface ProfileFormValues {
  first_name: string;
  last_name: string;
  dni: string;
  gender: string;
  age: string;
  phone_number: string;
  postal_code: string;
  address: string;
  club: string;
  federation_license: string;
  medical_info: string;
  emergency_contact: string;
  additional_info: string;
}

const TEXT_FIELDS = [
  'first_name',
  'last_name',
  'dni',
  'phone_number',
  'postal_code',
  'address',
  'club',
  'federation_license',
  'medical_info',
  'emergency_contact',
  'additional_info',
] as const;

type TextField = (typeof TEXT_FIELDS)[number];

const PHONE_FIELDS = ['phone_number', 'emergency_contact'] as const;
const DNI_FORMAT_ERROR = 'dni_format';
const REQUIRED_ERROR: Partial<Record<keyof ProfileFormValues, string>> = {
  first_name: 'first_name_required',
  last_name: 'last_name_required',
  dni: 'dni_required',
  gender: 'gender_required',
  age: 'age_required',
};

const MAX_LENGTHS: Partial<Record<keyof ProfileFormValues, { max: number; message: string }>> = {
  first_name: { max: 100, message: 'first_name_max' },
  last_name: { max: 100, message: 'last_name_max' },
  phone_number: { max: 32, message: 'phone_number_max' },
  postal_code: { max: 20, message: 'postal_code_max' },
  address: { max: 255, message: 'address_max' },
  club: { max: 120, message: 'club_max' },
  federation_license: {
    max: 120,
    message: 'federation_license_max',
  },
  medical_info: { max: 500, message: 'medical_info_max' },
  emergency_contact: {
    max: 120,
    message: 'emergency_contact_max',
  },
  additional_info: {
    max: 500,
    message: 'additional_info_max',
  },
};

const REQUIRED_FIELDS: (keyof ProfileFormValues)[] = [
  'first_name',
  'last_name',
  'dni',
  'gender',
  'age',
];

function valuesFromUser(user: UserProfile): ProfileFormValues {
  return {
    first_name: user.first_name ?? '',
    last_name: user.last_name ?? '',
    dni: user.dni ?? '',
    gender: user.gender ?? '',
    age: user.age?.toString() ?? '',
    phone_number: user.phone_number ?? '',
    postal_code: user.postal_code ?? '',
    address: user.address ?? '',
    club: user.club ?? '',
    federation_license: user.federation_license ?? '',
    medical_info: user.medical_info ?? '',
    emergency_contact: user.emergency_contact ?? '',
    additional_info: user.additional_info ?? '',
  };
}

function nullable(value: string) {
  const trimmed = value.trim();
  return trimmed ? trimmed : null;
}

function detailToMessage(detail: unknown): string | null {
  if (typeof detail === 'string') return detail;
  if (detail && typeof detail === 'object' && 'detail' in detail) {
    const value = (detail as { detail?: unknown }).detail;
    if (typeof value === 'string') return value;
  }
  return null;
}

function profileSubmitErrorMessage(
  error: unknown,
  t: (key: string, values?: Record<string, number>) => string,
) {
  if (error instanceof ApiError) {
    return detailToMessage(error.detail) ?? t('rejected', { status: error.status });
  }
  return t('save_failed');
}

function buildPatch(initial: ProfileFormValues, current: ProfileFormValues): PatchUserProfileInput {
  const patch: PatchUserProfileInput = {};
  const textPatch = patch as Partial<Record<TextField, string | null>>;

  for (const field of TEXT_FIELDS) {
    if (current[field] !== initial[field]) {
      textPatch[field] = nullable(current[field]);
    }
  }

  if (current.gender !== initial.gender) {
    patch.gender = nullable(current.gender) as PatchUserProfileInput['gender'];
  }

  if (current.age !== initial.age) {
    patch.age = current.age.trim() ? Number(current.age) : null;
  }

  return patch;
}

function validate(values: ProfileFormValues): Partial<Record<keyof ProfileFormValues, string>> {
  const errors: Partial<Record<keyof ProfileFormValues, string>> = {};
  for (const fieldName of REQUIRED_FIELDS) {
    // En un pasaporte lo obligatorio es el número, no el prefijo del país.
    const value = fieldName === 'dni' ? values.dni.replace(/^[A-Z]*:/, '') : values[fieldName];
    if (!value.trim()) {
      errors[fieldName] = REQUIRED_ERROR[fieldName] ?? 'required';
    }
  }

  const dni = values.dni.trim();
  if (!errors.dni && dni && !IDENTITY_DOCUMENT_PATTERN.test(dni)) {
    errors.dni = DNI_FORMAT_ERROR;
  }

  const age = values.age.trim() ? Number(values.age) : null;
  if (!errors.age && (age === null || !Number.isInteger(age) || age < 14 || age > 120)) {
    errors.age = 'age_range';
  }

  for (const [fieldName, limit] of Object.entries(MAX_LENGTHS) as [
    keyof ProfileFormValues,
    { max: number; message: string },
  ][]) {
    if (!errors[fieldName] && values[fieldName].trim().length > limit.max) {
      errors[fieldName] = limit.message;
    }
  }

  for (const fieldName of PHONE_FIELDS) {
    const phone = values[fieldName].trim();
    if (!errors[fieldName] && phone && !isPhoneNumber(phone)) {
      errors[fieldName] = PHONE_NUMBER_MESSAGE;
    }
  }

  return errors;
}

function Optional() {
  const t = useTranslations('profile');
  return <> {t('optional')}</>;
}

function ProfileInput({ id, ...props }: ComponentProps<typeof Input> & { id: string }) {
  const t = useTranslations('profile_placeholder');
  return <Input id={id} placeholder={t(id)} {...props} />;
}

function field(
  id: keyof ProfileFormValues,
  label: string,
  values: ProfileFormValues,
  setFieldValue: (id: keyof ProfileFormValues, value: string) => void,
  validateField: (id: keyof ProfileFormValues) => void,
  errors: Partial<Record<keyof ProfileFormValues, string>>,
  type = 'text',
  requirement: 'required' | 'optional' | undefined = undefined,
) {
  const error = errors[id];
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>
        {label}
        {requirement === 'optional' && <Optional />}
      </Label>
      {type === 'tel' ? (
        <PhoneInput
          id={id}
          aria-label={label}
          value={values[id]}
          onChange={(value) => setFieldValue(id, value)}
          onBlur={() => validateField(id)}
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
        />
      ) : (
        <ProfileInput
          id={id}
          aria-label={label}
          type={type === 'number' ? 'text' : type}
          inputMode={type === 'number' ? 'numeric' : undefined}
          value={values[id]}
          onChange={(event) => setFieldValue(id, event.target.value)}
          onBlur={() => validateField(id)}
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
        />
      )}
      {error && (
        <p id={`${id}-error`} role="alert" className="text-sm text-red-500 dark:text-red-400">
          {error}
        </p>
      )}
    </div>
  );
}

function selectField(
  id: keyof ProfileFormValues,
  label: string,
  values: ProfileFormValues,
  setFieldValue: (id: keyof ProfileFormValues, value: string) => void,
  errors: Partial<Record<keyof ProfileFormValues, string>>,
  placeholder: string,
  options: readonly { value: string; label: string }[],
  requirement: 'required' | 'optional' | undefined = undefined,
) {
  const error = errors[id];
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>
        {label}
        {requirement === 'optional' && <Optional />}
      </Label>
      <Select value={values[id]} onValueChange={(value) => setFieldValue(id, value)}>
        <SelectTrigger
          id={id}
          aria-label={label}
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
        >
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {error && (
        <p id={`${id}-error`} role="alert" className="text-sm text-red-500 dark:text-red-400">
          {error}
        </p>
      )}
    </div>
  );
}

export function ProfileForm({
  user,
  onSubmit,
}: {
  user: UserProfile;
  onSubmit: (input: PatchUserProfileInput) => Promise<void> | void;
}) {
  const t = useTranslations('profile');
  const tErrors = useTranslations('profile_errors');
  const validation = useValidationMessage();
  const initial = valuesFromUser(user);
  const [values, setValues] = useState(initial);
  const [saved, setSaved] = useState(false);
  const dirty = Object.keys(buildPatch(initial, values)).length > 0;

  const [saving, setSaving] = useState(false);
  useUnsavedWarning(dirty && !saving, t('unsaved_warning'));
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<keyof ProfileFormValues, string>>>(
    {},
  );

  function withFieldError(
    previousErrors: Partial<Record<keyof ProfileFormValues, string>>,
    id: keyof ProfileFormValues,
    error: string | undefined,
  ): Partial<Record<keyof ProfileFormValues, string>> {
    const nextErrors = { ...previousErrors };
    if (error) {
      nextErrors[id] = error;
    } else {
      delete nextErrors[id];
    }
    return nextErrors;
  }

  function setFieldValue(id: keyof ProfileFormValues, value: string) {
    const nextValues = { ...values, [id]: value };
    setValues(nextValues);
    const nextFieldErrors = validate(nextValues);
    setFieldErrors((currentErrors) => withFieldError(currentErrors, id, nextFieldErrors[id]));
  }

  function validateField(id: keyof ProfileFormValues) {
    const nextFieldErrors = validate(values);
    setFieldErrors((currentErrors) => withFieldError(currentErrors, id, nextFieldErrors[id]));
  }

  // Los errores se guardan como clave (o como mensaje del esquema) y se traducen al pintar.
  const shownErrors = Object.fromEntries(
    Object.entries(fieldErrors).map(([id, error]) => [
      id,
      error === PHONE_NUMBER_MESSAGE ? validation(error) : tErrors(error),
    ]),
  );

  const genderOptions = [
    { value: 'male', label: t('gender_male') },
    { value: 'female', label: t('gender_female') },
    { value: 'other', label: t('gender_other') },
    { value: 'prefer_not_to_say', label: t('gender_prefer_not') },
  ] as const;

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const errors = validate(values);
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      return;
    }

    setSaving(true);
    setSubmitError(null);
    try {
      await onSubmit(buildPatch(initial, values));
      // El back guarda sin los espacios sobrantes: se iguala para no dar el formulario por cambiado.
      setValues(
        (current) =>
          Object.fromEntries(
            Object.entries(current).map(([key, value]) => [key, value.trim()]),
          ) as unknown as ProfileFormValues,
      );
      setSaved(true);
      trackEvent('profile_saved');
    } catch (error) {
      setSubmitError(profileSubmitErrorMessage(error, tErrors));
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="space-y-6" onSubmit={submit}>
      <FormSection icon={<IdCard className="h-4 w-4" />} title={t('section_identity')}>
        <p className="max-w-xl text-sm text-text-muted">{t('sharing_note')}</p>
        <div className="max-w-xl space-y-5">
          {field(
            'first_name',
            t('label_first_name'),
            values,
            setFieldValue,
            validateField,
            shownErrors,
            'text',
            'required',
          )}
          {field(
            'last_name',
            t('label_last_name'),
            values,
            setFieldValue,
            validateField,
            shownErrors,
            'text',
            'required',
          )}
          <DocumentField
            value={values.dni}
            onChange={(value) => setFieldValue('dni', value)}
            onBlur={() => validateField('dni')}
            error={shownErrors.dni}
          />
          {selectField(
            'gender',
            t('label_gender'),
            values,
            setFieldValue,
            shownErrors,
            t('label_gender_select'),
            genderOptions,
            'required',
          )}
          {field(
            'age',
            t('label_age'),
            values,
            setFieldValue,
            validateField,
            shownErrors,
            'number',
            'required',
          )}
          <div className="space-y-1.5">
            <Label htmlFor="email">{t('label_email')}</Label>
            <Input id="email" value={user.email} disabled readOnly />
          </div>
        </div>
      </FormSection>

      <FormSection icon={<Phone className="h-4 w-4" />} title={t('section_contact')}>
        <div className="max-w-xl space-y-5">
          {field(
            'phone_number',
            t('label_phone'),
            values,
            setFieldValue,
            validateField,
            shownErrors,
            'tel',
            'optional',
          )}
          {field(
            'postal_code',
            t('label_postal_code'),
            values,
            setFieldValue,
            validateField,
            shownErrors,
            'text',
            'optional',
          )}
          {field(
            'address',
            t('label_address'),
            values,
            setFieldValue,
            validateField,
            shownErrors,
            'text',
            'optional',
          )}
          {field(
            'emergency_contact',
            t('label_emergency_contact'),
            values,
            setFieldValue,
            validateField,
            shownErrors,
            'tel',
            'optional',
          )}
        </div>
      </FormSection>

      <FormSection icon={<FileText className="h-4 w-4" />} title={t('section_additional')}>
        <div className="max-w-xl space-y-5">
          {field(
            'club',
            t('label_club'),
            values,
            setFieldValue,
            validateField,
            shownErrors,
            'text',
            'optional',
          )}
          {field(
            'federation_license',
            t('label_federation_license'),
            values,
            setFieldValue,
            validateField,
            shownErrors,
            'text',
            'optional',
          )}
          {field(
            'medical_info',
            t('label_medical_info'),
            values,
            setFieldValue,
            validateField,
            shownErrors,
            'text',
            'optional',
          )}
          {field(
            'additional_info',
            t('label_additional_info'),
            values,
            setFieldValue,
            validateField,
            shownErrors,
            'text',
            'optional',
          )}
        </div>
      </FormSection>

      {submitError && (
        <p role="alert" className="text-sm text-red-500 dark:text-red-400">
          {submitError}
        </p>
      )}
      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" disabled={saving}>
          {saved && !dirty ? <Check /> : <Save />}
          {t(saving ? 'saving' : saved && !dirty ? 'saved' : 'save')}
        </Button>
        {dirty ? <p className="text-sm text-text-secondary">{t('unsaved')}</p> : null}
      </div>
    </form>
  );
}
