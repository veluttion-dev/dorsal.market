'use client';
import { DorsalCard } from '@/components/dorsal/dorsal-card';
import { SharePublishedDialog } from '@/components/dorsal/share-published.client';
import type { PublishedDorsal } from '@/components/dorsal/share-published.client';
import { FormSection } from '@/components/form/form-section';
import { PhoneInput } from '@/components/form/phone-input.client';
import { PhotoUpload } from '@/components/form/photo-upload.client';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useUpdateDorsal } from '@/features/dorsals/hooks/use-my-dorsal';
import { usePublishDorsal } from '@/features/dorsals/hooks/use-publish-dorsal';
import {
  SPAIN,
  countryOptions,
  formatWorldLocation,
  parseWorldLocation,
} from '@/features/dorsals/lib/countries';
import { distanceLabel } from '@/features/dorsals/lib/distances';
import {
  clearPublishDraft,
  loadPublishDraft,
  savePublishDraft,
} from '@/features/dorsals/lib/publish-draft-storage';
import {
  SPAIN_PROVINCES,
  formatSpainLocation,
  getProvinceCities,
  parseSpainLocation,
} from '@/features/dorsals/lib/spain-locations';
import { useTransactionError } from '@/features/transactions/hooks/use-transaction-error';
import { isSellerOnboardingRequiredError } from '@/features/transactions/lib/errors';
import { useMe } from '@/features/users/hooks/use-me';
import { usePublicProfile } from '@/features/users/hooks/use-public-profile';
import { trackEvent } from '@/lib/track';
import { useValidationMessage } from '@/lib/use-validation-message';
import { cn } from '@/lib/utils';
import { formatPrice } from '@dorsal/domain';
import {
  Distance,
  type MyDorsal,
  PublishDorsalInput,
  ShirtSize,
  minSaleDate,
} from '@dorsal/schemas';
import { zodResolver } from '@hookform/resolvers/zod';
import { Camera, CreditCard, MapPin, Phone, Trophy, Wallet } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import type { z } from 'zod';

type FormInput = z.input<typeof PublishDorsalInput>;
type FormValues = z.output<typeof PublishDorsalInput>;

// Campos de cada paso, para validar al avanzar y para volver al paso que tiene un error.
const STEPS = [
  { key: 'photo', fields: ['photo_url'] },
  {
    key: 'race',
    fields: ['race_name', 'bib_number', 'race_date', 'location', 'distance', 'start_corral'],
  },
  { key: 'items', fields: ['included_items', 'purchase_requirements'] },
  { key: 'price', fields: ['price_amount'] },
  { key: 'contact', fields: ['contact', 'sale_reason'] },
] as const;
const LAST_STEP = STEPS.length - 1;

const distances: Distance[] = [...Distance.options];
const shirtSizes: ShirtSize[] = [...ShirtSize.options];
const itemKeys = ['chip', 'shirt', 'bag', 'medal', 'refreshments'] as const;

const NON_DIGITS = /\D/g;
// Mensaje genérico de `IsoDate` (en inglés) que se sustituye por uno traducido.
const ISO_DATE_FORMAT_MESSAGE = 'must be YYYY-MM-DD';

function FieldError({ message }: { message: string | undefined }) {
  const validation = useValidationMessage();
  if (!message) return null;
  return <p className="text-sm text-red-500 dark:text-red-400">{validation(message)}</p>;
}

function draftLocation(location: unknown): string {
  if (typeof location !== 'string') return '';
  return parseSpainLocation(location) || parseWorldLocation(location) ? location : '';
}

/** Los datos guardados de un anuncio propio, como valores del formulario. */
function listingValues(listing: MyDorsal): Partial<FormInput> {
  return {
    publish: listing.status === 'published',
    photo_url: listing.photo_url,
    race_name: listing.race_name ?? '',
    bib_number: listing.bib_number ?? '',
    race_date: listing.race_date ?? '',
    location: listing.location ?? '',
    distance: (listing.distance ?? '') as Distance,
    start_corral: listing.start_corral ?? '',
    included_items: listing.included_items,
    purchase_requirements: listing.purchase_requirements,
    ...(listing.price_amount === null ? {} : { price_amount: listing.price_amount }),
    contact: {
      phone: listing.contact_phone ?? '',
      email: listing.contact_email ?? '',
      phone_visible: listing.phone_visible,
      email_visible: listing.email_visible,
    },
    sale_reason: listing.sale_reason ?? '',
  };
}

// Lo que se cuenta al pasar de cada paso al siguiente.
const STEP_EVENTS = [
  'publish_step_photo',
  'publish_step_race',
  'publish_step_items',
  'publish_step_price',
] as const;

export function PublishWizard({
  draftOwnerId,
  listing,
}: {
  draftOwnerId?: string | null;
  /** Anuncio propio que se está editando; sin él se publica uno nuevo. */
  listing?: MyDorsal;
} = {}) {
  const transactionError = useTransactionError();
  const t = useTranslations('publish_wizard');
  const tSell = useTranslations('sell');
  const me = useMe();
  const ownProfile = usePublicProfile(me.data?.id ?? draftOwnerId);
  const tDistance = useTranslations('distance');
  const router = useRouter();
  const create = usePublishDorsal();
  const update = useUpdateDorsal(listing?.id ?? '');
  const publish = listing ? update : create;
  const editingPublished = listing?.status === 'published';
  // Al editar mandan los datos guardados: el autoguardado del formulario nuevo no se toca.
  const persistedDraft = listing ? listingValues(listing) : loadPublishDraft(draftOwnerId);
  const form = useForm<FormInput, unknown, FormValues>({
    resolver: zodResolver(PublishDorsalInput),
    mode: 'all',
    reValidateMode: 'onChange',
    defaultValues: {
      publish: true,
      photo_url: '',
      included_items: { chip: false, shirt: false, bag: false, medal: false, refreshments: false },
      purchase_requirements: {
        requires_estimated_time: false,
        requires_shirt_size: false,
        requires_emergency_contact: false,
        fixed_shirt_size: null,
      },
      contact: { phone: '', email: '', phone_visible: true, email_visible: true },
      ...persistedDraft,
      // Un borrador antiguo con ubicación en texto libre no encaja en el selector: se vacía.
      location: draftLocation(persistedDraft?.location),
    },
  });
  const [province, setProvince] = useState(
    () => parseSpainLocation(draftLocation(persistedDraft?.location))?.province ?? '',
  );
  const provinceCities = getProvinceCities(province);
  const [country, setCountry] = useState(
    () => parseWorldLocation(draftLocation(persistedDraft?.location))?.countryCode ?? SPAIN,
  );
  const locale = useLocale();
  // Tras montar: Node y el navegador no nombran igual todos los países y la hidratación fallaría.
  const [countries, setCountries] = useState([{ code: SPAIN, name: '' }]);
  useEffect(() => setCountries(countryOptions(locale)), [locale]);
  const [step, setStep] = useState(0);
  // Dorsal recién publicado: abre el modal de «¡Compártelo!» antes de ir a su ficha.
  const [published, setPublished] = useState<PublishedDorsal | null>(null);
  const values = form.watch();
  const bibNumberField = form.register('bib_number');

  // Contacto del perfil como punto de partida, sin pisar lo ya escrito.
  const profilePhone = me.data?.phone_number;
  const profileEmail = me.data?.email;
  useEffect(() => {
    if (listing) return;
    if (profilePhone && !form.getValues('contact.phone')) {
      form.setValue('contact.phone', profilePhone.replace(/\s/g, ''));
    }
    if (profileEmail && !form.getValues('contact.email')) {
      form.setValue('contact.email', profileEmail);
    }
  }, [form, listing, profilePhone, profileEmail]);

  // Un borrador guardado hace tiempo puede traer una fecha que ya no sirve: se avisa al abrirlo.
  useEffect(() => {
    if (listing?.race_date) void form.trigger('race_date');
  }, [form, listing]);

  useEffect(() => {
    if (listing) return;
    const subscription = form.watch((value) => {
      savePublishDraft(value, draftOwnerId);
    });
    return () => subscription.unsubscribe();
  }, [form, draftOwnerId, listing]);

  function publishValues(values: FormValues, publishMode: boolean) {
    const payload = { ...values, publish: publishMode };
    const callbacks = {
      onSuccess: (saved: { dorsal_id: string } | MyDorsal) => {
        if (!listing) clearPublishDraft(draftOwnerId);
        if (publishMode && !editingPublished) trackEvent('published');
        toast.success(
          editingPublished
            ? t('toast_updated')
            : publishMode
              ? t('toast_published')
              : t('toast_draft'),
        );
        // Un borrador no tiene ficha pública: se vuelve a «Mis anuncios».
        if (!publishMode || editingPublished) {
          router.push('/perfil/anuncios');
          return;
        }
        setPublished({
          id: 'dorsal_id' in saved ? saved.dorsal_id : saved.id,
          race: values.race_name ?? '',
          distance: values.distance ? distanceLabel(values.distance, tDistance) : '',
          price: formatPrice(values.price_amount ?? 0),
        });
      },
      onError: (e: unknown) => {
        if (isSellerOnboardingRequiredError(e)) {
          toast.error(t('onboarding_required_error'), {
            action: {
              label: t('onboarding_required_action'),
              onClick: () => router.push('/vender/onboarding'),
            },
          });
          return;
        }
        toast.error(transactionError(e));
      },
    };
    if (listing) update.mutate(payload, callbacks);
    else create.mutate(payload, callbacks);
  }

  // Un error en un paso que no se ve no sirve de nada: se vuelve a él.
  function showFirstError(errors: object) {
    const index = STEPS.findIndex(({ fields }) => fields.some((field) => field in errors));
    if (index >= 0) setStep(index);
  }

  function submit(publishMode: boolean) {
    form.setValue('publish', publishMode);
    void form.handleSubmit((values) => publishValues(values, publishMode), showFirstError)();
  }

  async function next() {
    const fields = [...(STEPS[step]?.fields ?? [])];
    if (!(await form.trigger(fields))) return;
    const reached = STEP_EVENTS[step];
    if (reached && !listing) trackEvent(reached);
    setStep((current) => Math.min(current + 1, LAST_STEP));
  }

  useEffect(() => {
    if (!listing) trackEvent('publish_started');
  }, [listing]);

  const itemLabels = {
    chip: t('item_chip'),
    shirt: t('item_shirt'),
    bag: t('item_bag'),
    medal: t('item_medal'),
    refreshments: t('item_refreshments'),
  };

  return (
    <div className="flex flex-col gap-8">
      {/* Vista previa de la tarjeta: arriba en escritorio, para verla mientras se rellena; en móvil, detrás. No se puede pulsar ni la leen los lectores de pantalla. */}
      <section className="order-last grid items-start gap-6 md:order-none md:grid-cols-[280px_minmax(0,1fr)]">
        <aside className="mx-auto w-full max-w-[280px]">
          <p className="mb-2 font-mono text-xs text-text-muted">{t('preview_title')}</p>
          <div inert aria-hidden="true">
            <DorsalCard
              transition={false}
              dorsal={{
                id: 'preview',
                race_name: String(values.race_name || t('preview_race')),
                distance: (values.distance || null) as Distance,
                location: String(values.location || t('preview_city')),
                race_date: values.race_date ? String(values.race_date) : null,
                price_amount: Number(values.price_amount) || 0,
                photo_url: String(values.photo_url || ''),
                status: 'published',
              }}
              seller={{
                average: ownProfile.data?.avg_rating_seller ?? null,
                sales: ownProfile.data?.total_sales ?? 0,
              }}
            />
          </div>
        </aside>
        <div className="space-y-3 rounded-lg border border-border bg-bg-card p-5">
          <h2 className="flex items-center gap-2 font-semibold">
            <Wallet aria-hidden="true" className="size-5 text-coral" />
            {tSell('payout_title')}
          </h2>
          <p className="text-sm text-text-secondary">{tSell('payout_info')}</p>
          <Link
            href="/perfil/cartera"
            className="inline-block text-sm font-medium text-accent hover:underline"
          >
            {tSell('wallet_link')}
          </Link>
        </div>
      </section>
      <SharePublishedDialog
        dorsal={published}
        onClose={() => {
          const id = published?.id;
          setPublished(null);
          if (id) router.push(`/dorsales/${id}`);
        }}
      />
      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          if (step < LAST_STEP) void next();
          else submit(true);
        }}
        className="min-w-0 space-y-5"
      >
        <ol className="grid grid-cols-5 gap-1.5">
          {STEPS.map(({ key }, index) => (
            <li key={key}>
              <button
                type="button"
                aria-current={index === step ? 'step' : undefined}
                onClick={() => setStep(index)}
                className="flex min-h-11 w-full flex-col gap-1.5 text-left"
              >
                <span
                  aria-hidden="true"
                  className={cn('h-1.5 w-full', index <= step ? 'bg-coral' : 'bg-border')}
                />
                <span
                  className={cn(
                    'truncate text-xs font-bold sm:text-sm',
                    index === step ? 'text-text-primary' : 'text-text-muted',
                  )}
                >
                  {t(`nav_${key}`)}
                </span>
              </button>
            </li>
          ))}
        </ol>
        <div hidden={step !== 0}>
          <FormSection
            icon={<Camera className="h-4 w-4" />}
            title={t('step1_title')}
            badge={t('step1_badge')}
          >
            <PhotoUpload
              value={form.watch('photo_url') || null}
              onChange={(url) => form.setValue('photo_url', url ?? '', { shouldValidate: true })}
            />
            <FieldError
              message={form.formState.errors.photo_url ? t('photo_required') : undefined}
            />
          </FormSection>
        </div>

        <div hidden={step !== 1}>
          <FormSection
            icon={<Trophy className="h-4 w-4" />}
            title={t('step2_title')}
            badge={t('step2_badge')}
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="race_name">{t('label_race_name')}</Label>
                <Input id="race_name" {...form.register('race_name')} />
                <FieldError message={form.formState.errors.race_name?.message} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="bib_number">{t('label_bib_number')}</Label>
                <Input
                  id="bib_number"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  maxLength={10}
                  autoComplete="off"
                  {...bibNumberField}
                  onChange={(event) => {
                    event.target.value = event.target.value.replace(NON_DIGITS, '');
                    return bibNumberField.onChange(event);
                  }}
                />
                <FieldError message={form.formState.errors.bib_number?.message} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="race_date">{t('label_race_date')}</Label>
                <Input
                  id="race_date"
                  type="date"
                  min={minSaleDate()}
                  {...form.register('race_date')}
                />
                <FieldError
                  message={
                    form.formState.errors.race_date?.message === ISO_DATE_FORMAT_MESSAGE
                      ? t('invalid_date')
                      : form.formState.errors.race_date?.message
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="location_country">{t('label_country')}</Label>
                <select
                  id="location_country"
                  value={country}
                  onChange={(event) => {
                    setCountry(event.target.value);
                    setProvince('');
                    form.setValue('location', '', { shouldDirty: true });
                  }}
                  className="w-full rounded-md border border-border bg-bg-elevated px-3 py-2 text-sm"
                >
                  {countries.map((option) => (
                    <option key={option.code} value={option.code}>
                      {option.name}
                    </option>
                  ))}
                </select>
              </div>
              {country === SPAIN ? (
                <>
                  <div className="space-y-1.5">
                    <Label htmlFor="location_province">{t('label_province')}</Label>
                    <select
                      id="location_province"
                      value={province}
                      onChange={(event) => {
                        setProvince(event.target.value);
                        form.setValue('location', '', { shouldDirty: true });
                      }}
                      className="w-full rounded-md border border-border bg-bg-elevated px-3 py-2 text-sm"
                    >
                      <option value="">{t('province_placeholder')}</option>
                      {SPAIN_PROVINCES.map((p) => (
                        <option key={p.name} value={p.name}>
                          {p.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="location">{t('label_city')}</Label>
                    <select
                      id="location"
                      disabled={!province}
                      {...form.register('location')}
                      className="w-full rounded-md border border-border bg-bg-elevated px-3 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <option value="">
                        {province ? t('city_placeholder') : t('city_needs_province')}
                      </option>
                      {provinceCities.map((city) => (
                        <option key={city} value={formatSpainLocation(city, province)}>
                          {city}
                        </option>
                      ))}
                    </select>
                    <FieldError
                      message={form.formState.errors.location ? t('location_required') : undefined}
                    />
                  </div>
                </>
              ) : (
                <div className="space-y-1.5">
                  <Label htmlFor="location_city">{t('label_city')}</Label>
                  <Input
                    id="location_city"
                    value={parseWorldLocation(String(values.location ?? ''))?.city ?? ''}
                    onChange={(event) =>
                      form.setValue('location', formatWorldLocation(event.target.value, country), {
                        shouldDirty: true,
                      })
                    }
                  />
                  <FieldError
                    message={form.formState.errors.location ? t('location_required') : undefined}
                  />
                </div>
              )}
              <div className="space-y-1.5">
                <Label htmlFor="distance">{t('label_distance')}</Label>
                <select
                  id="distance"
                  {...form.register('distance')}
                  className="w-full rounded-md border border-border bg-bg-elevated px-3 py-2 text-sm"
                >
                  <option value="">{t('label_distance_placeholder')}</option>
                  {distances.map((d) => (
                    <option key={d} value={d}>
                      {distanceLabel(d, tDistance)}
                    </option>
                  ))}
                </select>
                <FieldError message={form.formState.errors.distance?.message} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="start_corral">{t('label_start_corral')}</Label>
                <Input id="start_corral" {...form.register('start_corral')} />
                <FieldError message={form.formState.errors.start_corral?.message} />
              </div>
            </div>
            <FieldError message={form.formState.errors.included_items?.message} />
          </FormSection>
        </div>

        <div hidden={step !== 2}>
          <FormSection
            icon={<MapPin className="h-4 w-4" />}
            title={t('step3_title')}
            badge={t('step3_badge')}
          >
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {itemKeys.map((k) => (
                <label
                  key={k}
                  htmlFor={`item-${k}`}
                  className="flex items-center gap-2 rounded-md border border-border bg-bg-elevated px-3 py-2.5 text-sm"
                >
                  <Checkbox
                    id={`item-${k}`}
                    checked={form.watch(`included_items.${k}`)}
                    onCheckedChange={(c) => {
                      const checked = c === true;
                      form.setValue(`included_items.${k}`, checked, { shouldValidate: true });
                      if (k === 'shirt' && !checked) {
                        form.setValue('purchase_requirements.fixed_shirt_size', null, {
                          shouldValidate: true,
                        });
                        form.setValue('purchase_requirements.requires_shirt_size', false, {
                          shouldValidate: true,
                        });
                      }
                    }}
                  />
                  {itemLabels[k]}
                </label>
              ))}
            </div>
            <div className="space-y-4 border-t border-border pt-5">
              <div>
                <h3 className="text-sm font-semibold">{t('buyer_data_title')}</h3>
                <p className="mt-1 text-sm text-text-muted">{t('buyer_data_note')}</p>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <label
                  htmlFor="requires-estimated-time"
                  className="flex items-center gap-2 text-sm"
                >
                  <Checkbox
                    id="requires-estimated-time"
                    checked={form.watch('purchase_requirements.requires_estimated_time') ?? false}
                    onCheckedChange={(checked) =>
                      form.setValue(
                        'purchase_requirements.requires_estimated_time',
                        checked === true,
                        {
                          shouldValidate: true,
                        },
                      )
                    }
                  />
                  {t('ask_time')}
                </label>
                <label
                  htmlFor="requires-emergency-contact"
                  className="flex items-center gap-2 text-sm"
                >
                  <Checkbox
                    id="requires-emergency-contact"
                    checked={
                      form.watch('purchase_requirements.requires_emergency_contact') ?? false
                    }
                    onCheckedChange={(checked) =>
                      form.setValue(
                        'purchase_requirements.requires_emergency_contact',
                        checked === true,
                        { shouldValidate: true },
                      )
                    }
                  />
                  {t('ask_emergency')}
                </label>
              </div>
              {form.watch('included_items.shirt') && (
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="fixed-shirt-size">{t('fixed_size')}</Label>
                    <select
                      id="fixed-shirt-size"
                      className="w-full rounded-md border border-border bg-bg-elevated px-3 py-2 text-sm"
                      value={form.watch('purchase_requirements.fixed_shirt_size') ?? ''}
                      onChange={(event) => {
                        const fixedSize = event.target.value
                          ? (event.target.value as ShirtSize)
                          : null;
                        form.setValue('purchase_requirements.fixed_shirt_size', fixedSize, {
                          shouldValidate: true,
                        });
                        if (fixedSize) {
                          form.setValue('purchase_requirements.requires_shirt_size', false);
                        }
                      }}
                    >
                      <option value="">{t('no_fixed_size')}</option>
                      {shirtSizes.map((size) => (
                        <option key={size} value={size}>
                          {size}
                        </option>
                      ))}
                    </select>
                    <FieldError
                      message={
                        form.formState.errors.purchase_requirements?.fixed_shirt_size?.message
                      }
                    />
                  </div>
                  <label
                    htmlFor="requires-shirt-size"
                    className="flex items-center gap-2 self-end pb-2 text-sm"
                  >
                    <Checkbox
                      id="requires-shirt-size"
                      disabled={Boolean(form.watch('purchase_requirements.fixed_shirt_size'))}
                      checked={form.watch('purchase_requirements.requires_shirt_size') ?? false}
                      onCheckedChange={(checked) =>
                        form.setValue(
                          'purchase_requirements.requires_shirt_size',
                          checked === true,
                          {
                            shouldValidate: true,
                          },
                        )
                      }
                    />
                    {t('ask_size')}
                  </label>
                </div>
              )}
            </div>
          </FormSection>
        </div>

        <div hidden={step !== 3}>
          <FormSection
            icon={<CreditCard className="h-4 w-4" />}
            title={t('step4_title')}
            badge={t('step4_badge')}
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="price_amount">{t('label_price')}</Label>
                <Input
                  id="price_amount"
                  type="number"
                  step="0.01"
                  {...form.register('price_amount', { valueAsNumber: true })}
                />
                <FieldError message={form.formState.errors.price_amount?.message} />
              </div>
              <div className="space-y-3 rounded-md border border-border bg-bg-elevated px-3 py-3 text-sm text-text-secondary">
                <p>{t('stripe_connect_notice')}</p>
                <Link href="/vender/onboarding" className="font-bold underline underline-offset-4">
                  {t('onboarding_required_action')}
                </Link>
              </div>
            </div>
          </FormSection>
        </div>

        <div hidden={step !== 4}>
          <FormSection
            icon={<Phone className="h-4 w-4" />}
            title={t('step5_title')}
            badge={t('step5_badge')}
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="contact_phone">{t('label_phone')}</Label>
                <PhoneInput
                  id="contact_phone"
                  value={String(values.contact?.phone ?? '')}
                  onChange={(phone) =>
                    form.setValue('contact.phone', phone, { shouldValidate: true })
                  }
                />
                <FieldError message={form.formState.errors.contact?.phone?.message} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="contact_email">{t('label_email')}</Label>
                <Input id="contact_email" type="email" {...form.register('contact.email')} />
                <FieldError message={form.formState.errors.contact?.email?.message} />
              </div>
              <label htmlFor="phone_visible" className="flex items-center gap-2 text-sm">
                <Checkbox
                  id="phone_visible"
                  checked={form.watch('contact.phone_visible')}
                  onCheckedChange={(c) =>
                    form.setValue('contact.phone_visible', c === true, { shouldValidate: true })
                  }
                />
                {t('label_show_phone')}
              </label>
              <label htmlFor="email_visible" className="flex items-center gap-2 text-sm">
                <Checkbox
                  id="email_visible"
                  checked={form.watch('contact.email_visible')}
                  onCheckedChange={(c) =>
                    form.setValue('contact.email_visible', c === true, { shouldValidate: true })
                  }
                />
                {t('label_show_email')}
              </label>
            </div>
            <p className="text-sm text-text-secondary">{t('visibility_notice')}</p>
            <div className="mt-3 space-y-1.5">
              <Label htmlFor="sale_reason">{t('label_sale_reason')}</Label>
              <textarea
                id="sale_reason"
                {...form.register('sale_reason')}
                className="w-full rounded-md border border-border bg-bg-elevated px-3 py-2 text-sm"
                rows={3}
              />
              <FieldError message={form.formState.errors.sale_reason?.message} />
            </div>
          </FormSection>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <Button
            type="button"
            variant="ghost"
            className={cn(step === 0 && 'invisible')}
            onClick={() => setStep((current) => Math.max(0, current - 1))}
          >
            {t('back')}
          </Button>
          <div className="flex flex-wrap gap-3">
            {editingPublished ? (
              <Button type="button" disabled={publish.isPending} onClick={() => submit(true)}>
                {t('save_changes')}
              </Button>
            ) : (
              <Button
                type="button"
                variant="outline"
                disabled={publish.isPending}
                onClick={() => submit(false)}
              >
                {t('save_draft')}
              </Button>
            )}
            {step < LAST_STEP ? (
              <Button key="next" type="button" onClick={() => void next()}>
                {t('next')}
              </Button>
            ) : editingPublished ? null : (
              <Button
                key="publish"
                type="button"
                disabled={publish.isPending}
                onClick={() => submit(true)}
              >
                {publish.isPending ? t('publishing') : t('publish')}
              </Button>
            )}
          </div>
        </div>
      </form>
    </div>
  );
}
