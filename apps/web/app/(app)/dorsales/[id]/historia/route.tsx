import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { distanceLabel } from '@/features/dorsals/lib/distances';
import { getDorsalDetail } from '@/features/dorsals/server/get-detail';
import { formatRaceDate } from '@/i18n/format-date';
import { formatPrice } from '@dorsal/domain';
import { getLocale, getTranslations } from 'next-intl/server';
import { ImageResponse } from 'next/og';

const SIZE = { width: 1080, height: 1920 };
// El generador de la imagen no sabe pintar WebP: con ese formato sale sin foto.
const PHOTO_TYPES = ['image/jpeg', 'image/png'];

async function photoData(url: string): Promise<string | null> {
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(8000) });
    const type = response.headers.get('content-type')?.split(';')[0] ?? '';
    if (!response.ok || !PHOTO_TYPES.includes(type)) return null;
    const bytes = Buffer.from(await response.arrayBuffer());
    return `data:${type};base64,${bytes.toString('base64')}`;
  } catch {
    return null;
  }
}

/** Imagen vertical (1080×1920) del anuncio, para publicarla en stories. */
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const dorsal = await getDorsalDetail(id);
  if (!dorsal) return new Response(null, { status: 404 });

  const [t, tDistance, locale, logo, photo] = await Promise.all([
    getTranslations('share'),
    getTranslations('distance'),
    getLocale(),
    readFile(join(process.cwd(), 'public/brand/kmbio-logo-dorsal.svg'), 'base64'),
    photoData(dorsal.photo_url),
  ]);
  const details = [
    distanceLabel(dorsal.distance, tDistance),
    dorsal.race_date ? formatRaceDate(dorsal.race_date, locale) : null,
    dorsal.location,
  ].filter(Boolean);

  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        padding: 72,
        background: '#FEF7F5',
        color: '#111111',
      }}
    >
      <img src={`data:image/svg+xml;base64,${logo}`} width={480} height={246} alt="" />
      <div style={{ display: 'flex', marginTop: 48, fontSize: 44, color: '#A7281E' }}>
        {t('story_headline')}
      </div>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: 936,
          height: 880,
          marginTop: 40,
          borderRadius: 40,
          overflow: 'hidden',
          background: '#E63B2E',
        }}
      >
        {photo ? (
          <img src={photo} width={936} height={880} style={{ objectFit: 'cover' }} alt="" />
        ) : (
          <div style={{ display: 'flex', fontSize: 120 }}>
            {distanceLabel(dorsal.distance, tDistance)}
          </div>
        )}
      </div>
      <div style={{ display: 'flex', marginTop: 48, fontSize: 68, textAlign: 'center' }}>
        {dorsal.race_name}
      </div>
      <div style={{ display: 'flex', marginTop: 20, fontSize: 38, color: '#686261' }}>
        {details.join(' · ')}
      </div>
      <div style={{ display: 'flex', marginTop: 28, fontSize: 112 }}>
        {formatPrice(dorsal.price_amount)}
      </div>
      <div style={{ display: 'flex', marginTop: 'auto', fontSize: 34, color: '#686261' }}>
        {new URL(request.url).host}
      </div>
    </div>,
    {
      ...SIZE,
      headers: { 'content-disposition': `attachment; filename="kmbio-dorsal-${dorsal.id}.png"` },
    },
  );
}
