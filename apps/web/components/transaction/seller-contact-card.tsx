import type { SellerContact } from '@dorsal/schemas';
import { useTranslations } from 'next-intl';
import { CopyValue } from './copy-value.client';

/** El back solo envía el teléfono y el correo del vendedor cuando el pago ya está retenido. */
export function SellerContactCard({ contact }: { contact: SellerContact }) {
  const t = useTranslations('seller_contact');
  if (!contact.phone_number && !contact.email) return null;
  return (
    <section className="rounded-lg border border-border bg-bg-card p-5">
      <h2 className="font-semibold">{t('title')}</h2>
      <p className="mt-1 text-sm text-text-secondary">{t('use_only')}</p>
      <dl className="mt-4 grid gap-3 sm:grid-cols-2">
        {(
          [
            ['name', contact.full_name],
            ['phone', contact.phone_number],
            ['email', contact.email],
          ] as const
        ).map(([key, value]) =>
          value ? (
            <div key={key}>
              <dt className="text-xs text-text-secondary">{t(key)}</dt>
              <dd className="text-sm font-medium">
                <CopyValue value={value} label={t(key)} />
              </dd>
            </div>
          ) : null,
        )}
      </dl>
    </section>
  );
}
