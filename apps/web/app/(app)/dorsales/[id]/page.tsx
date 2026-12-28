import { Bib } from '@/components/dorsal/bib';
import { BibTransition } from '@/components/dorsal/bib-transition.client';
import { BuyButton } from '@/components/dorsal/buy-button.client';
import { STATUS_BADGE } from '@/components/dorsal/dorsal-card';
import { IncludedIcons } from '@/components/dorsal/included-icons';
import { SellerCardSkeleton, SellerSection } from '@/components/dorsal/seller-section';
import { ShareDorsal } from '@/components/dorsal/share-dorsal.client';
import { daysUntilRace } from '@/features/dorsals/lib/days-left';
import { distanceLabel } from '@/features/dorsals/lib/distances';
import { getDorsalDetail } from '@/features/dorsals/server/get-detail';
import { formatRaceDate } from '@/i18n/format-date';
import { cn } from '@/lib/utils';
import { formatPrice } from '@dorsal/domain';
import { Mail, Phone } from 'lucide-react';
import type { Metadata } from 'next';
import { getLocale, getTranslations } from 'next-intl/server';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';

export const revalidate = 300;

type Params = { id: string };

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { id } = await params;
  const d = await getDorsalDetail(id);
  const t = await getTranslations('meta');
  if (!d) return { title: t('dorsal_not_found') };
  const tDistance = await getTranslations('distance');
  const locale = await getLocale();
  const title = `${d.race_name} ${distanceLabel(d.distance, tDistance)}`;
  return {
    title,
    description: t('dorsal_description', {
      race: d.race_name,
      location: d.location,
      date: formatRaceDate(d.race_date, locale),
      price: formatPrice(d.price_amount),
    }),
    alternates: { canonical: `/dorsales/${d.id}` },
    openGraph: { title, images: [d.photo_url] },
    twitter: { card: 'summary_large_image', title: d.race_name, images: [d.photo_url] },
  };
}

export default async function DorsalDetailPage({ params }: { params: Promise<Params> }) {
  const { id } = await params;
  const d = await getDorsalDetail(id);
  if (!d) notFound();

  const t = await getTranslations('dorsals');
  const tDistance = await getTranslations('distance');
  const locale = await getLocale();
  const distance = distanceLabel(d.distance, tDistance);
  const days = daysUntilRace(d.race_date);
  const shirt = d.purchase_requirements.fixed_shirt_size;
  const bibDetails = [
    d.bib_number ? distance : null,
    d.start_corral ? t('corral', { name: d.start_corral }) : null,
    shirt ? t('shirt_size', { size: shirt }) : null,
  ].filter(Boolean);
  const facts = [
    [t('city'), d.location],
    [t('date'), formatRaceDate(d.race_date, locale)],
    [t('distance'), distance],
    ...(d.bib_number ? [[t('bib_label'), d.bib_number]] : []),
  ];

  return (
    <main className="container mx-auto px-4 py-6 sm:py-8">
      <p className="mb-4">
        <Link href="/dorsales" className="text-sm font-bold underline underline-offset-4">
          ← {t('back')}
        </Link>
      </p>
      {/* En móvil las columnas se disuelven para que la barra de compra pueda pegarse abajo. */}
      <div className="flex flex-col gap-6 lg:grid lg:grid-cols-2 lg:items-start lg:gap-8">
        <div className="contents lg:block lg:space-y-5">
          <BibTransition id={d.id}>
            <Bib band={d.race_name} bandAs="p" distance={d.distance}>
              <p
                className={cn(
                  'display px-3 pt-4 text-center',
                  (d.bib_number ?? distance).length > 5 ? 'text-7xl' : 'text-9xl sm:text-[10rem]',
                )}
              >
                {d.bib_number ?? distance}
              </p>
              {bibDetails.length > 0 ? (
                <p className="px-6 pb-3 pt-1 text-center font-mono text-xs">
                  {bibDetails.join(' · ')}
                </p>
              ) : null}
              {days !== null ? (
                <p className="mx-3 flex items-baseline justify-between rounded-sm bg-ink px-3 py-2 font-mono text-xs uppercase text-led">
                  <span>{t('days_before')}</span>
                  <span className="font-led text-4xl font-black">{days}</span>
                  <span>{t('days_after')}</span>
                </p>
              ) : null}
              <p className="mx-3 mt-3 flex items-center justify-between gap-2 border-t-2 border-dashed border-ink px-5 pb-8 pt-2">
                <span className="font-mono text-xs">
                  <span className="block font-bold uppercase">{t('price')}</span>
                  <span className="block">{t('payment_escrow')}</span>
                </span>
                <span className="display text-5xl">{formatPrice(d.price_amount)}</span>
              </p>
            </Bib>
          </BibTransition>
          <div className="relative aspect-[4/3] overflow-hidden rounded-lg border-2 border-dashed border-border bg-bg-elevated">
            <Image
              src={d.photo_url}
              alt={t('photo_alt', { race: d.race_name })}
              fill
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-contain"
              priority
            />
          </div>
        </div>

        <div className="contents lg:block lg:space-y-6">
          <div>
            {d.status !== 'published' ? (
              <p
                className={cn(
                  'mb-2 inline-block rounded-md px-2 py-1 text-xs font-bold',
                  STATUS_BADGE[d.status].className,
                )}
              >
                {t(`status.${d.status}`)}
              </p>
            ) : null}
            <div className="flex items-start justify-between gap-3">
              <h1 className="display text-4xl sm:text-5xl">{d.race_name}</h1>
              <ShareDorsal
                dorsalId={d.id}
                race={d.race_name}
                distance={distance}
                price={formatPrice(d.price_amount)}
              />
            </div>
          </div>
          <dl>
            {facts.map(([label, value]) => (
              <div
                key={label}
                className="flex justify-between gap-4 border-b-2 border-dashed border-border py-2.5"
              >
                <dt className="text-text-secondary">{label}</dt>
                <dd className="text-right font-mono">{value}</dd>
              </div>
            ))}
          </dl>
          <section>
            <h2 className="mb-3 text-sm font-semibold text-text-secondary">{t('includes')}</h2>
            <IncludedIcons items={d.included_items} />
          </section>
          {d.sale_reason ? (
            <section>
              <h2 className="mb-1 text-sm font-semibold text-text-secondary">{t('sale_reason')}</h2>
              <p>{d.sale_reason}</p>
            </section>
          ) : null}
          <p className="rounded-md border-2 border-dashed border-coral px-4 py-3 text-sm">
            {t('transfer_warning')}
          </p>
          <div className="max-lg:sticky max-lg:bottom-0 max-lg:z-30 max-lg:-mx-4 max-lg:border-t max-lg:border-border max-lg:bg-bg-primary max-lg:px-4 max-lg:pb-[max(0.75rem,env(safe-area-inset-bottom))] max-lg:pt-3">
            <div className="flex items-center gap-4">
              <span className="display text-3xl lg:hidden">{formatPrice(d.price_amount)}</span>
              <div className="flex-1">
                <BuyButton
                  dorsalId={d.id}
                  sellerId={d.seller_id}
                  status={d.status}
                  raceDate={d.race_date}
                />
              </div>
            </div>
            <p className="mt-2 text-center font-mono text-xs text-text-muted">
              {t('custody_note')}
            </p>
          </div>
          <Suspense fallback={<SellerCardSkeleton />}>
            <SellerSection sellerId={d.seller_id} sellerName={d.seller_name} />
          </Suspense>
          {d.contact_phone || d.contact_email ? (
            <div className="space-y-2 rounded-lg border border-border bg-bg-card p-5 text-sm">
              <h2 className="font-semibold">{t('contact')}</h2>
              {d.contact_phone ? (
                <p className="flex items-center gap-2">
                  <Phone aria-hidden="true" className="size-4" />
                  {d.contact_phone}
                </p>
              ) : null}
              {d.contact_email ? (
                <p className="flex items-center gap-2 break-all">
                  <Mail aria-hidden="true" className="size-4 shrink-0" />
                  {d.contact_email}
                </p>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>
    </main>
  );
}
