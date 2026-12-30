import { type BuyerContact, type BuyerTransferProfile, passportParts } from '@dorsal/schemas';
import { useTranslations } from 'next-intl';

/**
 * Datos del comprador que el vendedor necesita para hacer el cambio de titularidad. El back solo
 * envía `buyer_profile` mientras la operación lo requiere.
 */
export function BuyerDataCard({
  contact,
  profile,
}: {
  contact: BuyerContact;
  profile: BuyerTransferProfile;
}) {
  const t = useTranslations('seller_buyer_data');
  const passport = passportParts(profile.dni ?? '');
  const rows = [
    ['full_name', profile.full_name],
    ['dni', passport ? `${t('passport')} ${passport.number} (${passport.country})` : profile.dni],
    ['email', contact.email],
    ['phone', profile.phone_number ?? contact.phone_number],
    ['shirt_size', profile.t_shirt_size],
    ['estimated_time', profile.estimated_time],
    ['emergency_contact', profile.emergency_contact],
    ['medical_info', profile.medical_info],
  ] as const;

  return (
    <section className="rounded-lg border border-border bg-bg-card p-5">
      <h2 className="font-semibold">{t('title')}</h2>
      <p className="mt-1 text-sm text-text-secondary">{t('use_only')}</p>
      <dl className="mt-4 grid gap-3 sm:grid-cols-2">
        {rows.map(([key, value]) =>
          value ? (
            <div key={key}>
              <dt className="text-xs text-text-secondary">{t(key)}</dt>
              <dd className="break-words text-sm font-medium">{value}</dd>
            </div>
          ) : null,
        )}
      </dl>
    </section>
  );
}
