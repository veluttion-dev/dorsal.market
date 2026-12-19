import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { daysUntilRace } from '@/features/dorsals/lib/days-left';
import { distanceTone } from '@/features/dorsals/lib/distance-colors';
import { distanceLabel } from '@/features/dorsals/lib/distances';
import { getDorsalDetail } from '@/features/dorsals/server/get-detail';
import { formatRaceDate } from '@/i18n/format-date';
import { formatPrice } from '@dorsal/domain';
import { getLocale, getTranslations } from 'next-intl/server';
import { ImageResponse } from 'next/og';

const RED = '#e63b2e';
const INK = '#111111';
const PIN = {
  position: 'absolute',
  width: 30,
  height: 30,
  borderRadius: 15,
  background: INK,
} as const;

/**
 * Imagen vertical (1080×1920) del dorsal para Instagram Stories y TikTok, que no aceptan
 * enlaces de compartir: se comparte la imagen y el enlace va en el sticker.
 */
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const d = await getDorsalDetail(id);
  if (!d) return new Response('Not found', { status: 404 });

  const [t, tDistance, tDorsals, locale, font] = await Promise.all([
    getTranslations('share'),
    getTranslations('distance'),
    getTranslations('dorsals'),
    getLocale(),
    readFile(join(process.cwd(), 'assets/fonts/barlow-condensed-latin-800-normal.woff')),
  ]);
  const distance = distanceLabel(d.distance, tDistance);
  const tone = distanceTone(d.distance);
  const big = d.bib_number ?? distance;
  const days = daysUntilRace(d.race_date);

  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: '120px 80px',
        background: RED,
        color: 'white',
        fontFamily: 'Barlow Condensed',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
        <div
          style={{
            display: 'flex',
            width: 96,
            height: 68,
            borderRadius: 12,
            background: 'white',
            position: 'relative',
          }}
        >
          {[
            [12, 12],
            [72, 12],
            [12, 46],
            [72, 46],
          ].map(([left, top]) => (
            <div
              key={`${left}-${top}`}
              style={{ ...PIN, width: 12, height: 12, left, top, background: RED }}
            />
          ))}
        </div>
        <span style={{ fontSize: 96, letterSpacing: 2 }}>KMBIO</span>
        <span
          style={{
            marginLeft: 'auto',
            fontSize: 44,
            textTransform: 'uppercase',
            border: '4px solid white',
            borderRadius: 999,
            padding: '6px 28px',
          }}
        >
          {t('story_badge')}
        </span>
      </div>

      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          position: 'relative',
          background: 'white',
          color: INK,
          border: `8px solid ${INK}`,
          borderRadius: 36,
          overflow: 'hidden',
          transform: 'rotate(-3deg)',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            padding: '28px 90px',
            background: tone.bg,
            color: tone.fg,
            fontSize: 56,
            textTransform: 'uppercase',
            textAlign: 'center',
            lineHeight: 1.05,
          }}
        >
          {d.race_name}
        </div>
        <div style={{ ...PIN, left: 28, top: 28 }} />
        <div style={{ ...PIN, right: 28, top: 28 }} />
        <div style={{ ...PIN, left: 28, bottom: 28 }} />
        <div style={{ ...PIN, right: 28, bottom: 28 }} />
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            fontSize: big.length > 5 ? 220 : 340,
            lineHeight: 1,
            padding: '40px 40px 10px',
          }}
        >
          {big}
        </div>
        <div style={{ display: 'flex', justifyContent: 'center', fontSize: 52, gap: 24 }}>
          <span>{distance}</span>
          <span>·</span>
          <span>{formatRaceDate(d.race_date, locale)}</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'center', fontSize: 44, opacity: 0.75 }}>
          {d.location}
        </div>
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'baseline',
            margin: '30px 60px 0',
            padding: '24px 0 70px',
            borderTop: `6px dashed ${INK}`,
            fontSize: 150,
          }}
        >
          {formatPrice(d.price_amount)}
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 16, fontSize: 52 }}>
        {days !== null && days >= 0 ? (
          <span style={{ fontSize: 72 }}>
            {`${tDorsals('days_before')} ${days} ${tDorsals('days_after')}`.toUpperCase()}
          </span>
        ) : null}
        <span style={{ textTransform: 'uppercase' }}>{t('story_cta')}</span>
      </div>
    </div>,
    {
      width: 1080,
      height: 1920,
      fonts: [{ name: 'Barlow Condensed', data: font, weight: 800, style: 'normal' }],
      // El precio o el estado pueden cambiar: nada de caché inmutable.
      headers: { 'cache-control': 'public, max-age=300, stale-while-revalidate=600' },
    },
  );
}
