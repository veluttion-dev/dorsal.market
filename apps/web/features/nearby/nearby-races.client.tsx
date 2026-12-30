'use client';
import { Button } from '@/components/ui/button';
import type { LayerGroup, Map as LeafletMap } from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useLocale, useTranslations } from 'next-intl';
import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import { drawBaseMap } from './base-map';
import { type Place, type RaceOnSale, distanceKm } from './places';

type Position = { lat: number; lon: number };

// Península, Baleares y, alejando, Canarias.
const SPAIN_CENTER: [number, number] = [39.9, -3.7];
const SPAIN_ZOOM = 6;
const NEARBY_ZOOM = 8;
const MAX_FIXED_LABELS = 30;

const raceHref = (name: string) => ({ pathname: '/dorsales' as const, query: { race_name: name } });

/** Mapa de las localidades con dorsales a la venta, ordenadas por cercanía si se da permiso. */
export function NearbyRaces({ places, unplaced }: { places: Place[]; unplaced: RaceOnSale[] }) {
  const t = useTranslations('nearby');
  const locale = useLocale();
  const [position, setPosition] = useState<Position | null>(null);
  const [status, setStatus] = useState<'locating' | 'ready' | 'denied'>('locating');
  const container = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<{ map: LeafletMap; layer: LayerGroup } | null>(null);

  const locate = useCallback(() => {
    if (!navigator.geolocation) {
      setStatus('denied');
      return;
    }
    setStatus('locating');
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        // La posición no sale del navegador: solo sirve para centrar el mapa y ordenar la lista.
        setPosition({ lat: coords.latitude, lon: coords.longitude });
        setStatus('ready');
      },
      () => setStatus('denied'),
      { timeout: 10_000, maximumAge: 300_000 },
    );
  }, []);

  useEffect(() => {
    locate();
  }, [locate]);

  // Leaflet toca `window` al importarse: se carga solo en el navegador.
  useEffect(() => {
    let created: LeafletMap | null = null;
    let cancelled = false;
    void import('leaflet').then(({ default: L }) => {
      if (cancelled || !container.current) return;
      created = L.map(container.current, {
        preferCanvas: true,
        minZoom: 2,
        // Sin calles ni relieve, acercarse más no enseña nada.
        maxZoom: 9,
      }).setView(SPAIN_CENTER, SPAIN_ZOOM);
      created.attributionControl.addAttribution(
        '&copy; Instituto Geográfico Nacional · Natural Earth · GeoNames',
      );
      void drawBaseMap(L, created);
      setMap({ map: created, layer: L.layerGroup().addTo(created) });
    });
    return () => {
      cancelled = true;
      created?.remove();
    };
  }, []);

  useEffect(() => {
    if (!map) return;
    void import('leaflet').then(({ default: L }) => {
      map.layer.clearLayers();
      for (const place of places) {
        // El nombre de la carrera lo escribe el vendedor: se monta como texto, nunca como HTML.
        const popup = document.createElement('div');
        const title = document.createElement('strong');
        title.textContent = place.location;
        popup.append(title);
        for (const race of place.races) {
          const link = document.createElement('a');
          link.href = `/dorsales?race_name=${encodeURIComponent(race.name)}`;
          link.textContent = `${race.name} (${race.count})`;
          link.style.display = 'block';
          popup.append(link);
        }
        L.circleMarker([place.lat, place.lon], {
          radius: 9,
          color: '#E63B2E',
          weight: 4,
          fillColor: '#ffffff',
          fillOpacity: 1,
        })
          .bindTooltip(place.location.split(',')[0] ?? place.location, {
            // Sin mapa de calles, el nombre es lo que sitúa el punto; con muchos, se taparían.
            permanent: places.length <= MAX_FIXED_LABELS,
            direction: 'top',
            offset: [0, -8],
          })
          .bindPopup(popup)
          .addTo(map.layer);
      }
      if (position) {
        L.circleMarker([position.lat, position.lon], {
          radius: 7,
          color: '#ffffff',
          weight: 3,
          // Info de la marca: se distingue de las carreras.
          fillColor: '#0092B0',
          fillOpacity: 1,
        })
          .bindTooltip(t('you'))
          .addTo(map.layer);
        // Que se vea, al menos, la carrera más cercana.
        const [nearest] = [...places].sort(
          (a, b) => distanceKm(position, a) - distanceKm(position, b),
        );
        if (nearest) {
          map.map.fitBounds(
            [
              [position.lat, position.lon],
              [nearest.lat, nearest.lon],
            ],
            { padding: [60, 60], maxZoom: NEARBY_ZOOM },
          );
        } else {
          map.map.setView([position.lat, position.lon], NEARBY_ZOOM);
        }
      }
    });
  }, [map, places, position, t]);

  const sorted = places
    .map((place) => ({ ...place, km: position ? distanceKm(position, place) : null }))
    .sort((a, b) => (a.km ?? 0) - (b.km ?? 0) || a.location.localeCompare(b.location, locale));
  const kilometres = new Intl.NumberFormat(locale, { maximumFractionDigits: 0 });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-3">
        <output className="text-sm text-text-secondary">{t(status)}</output>
        {status === 'denied' ? (
          <Button type="button" variant="outline" size="sm" onClick={locate}>
            {t('retry')}
          </Button>
        ) : null}
      </div>

      {/* `isolate`: las capas de Leaflet no deben pintarse encima de la cabecera. */}
      <div
        ref={container}
        role="region"
        aria-label={t('map_label')}
        className="race-map isolate h-[60vh] min-h-80 w-full overflow-hidden rounded-lg border border-border"
      />

      {places.length === 0 && unplaced.length === 0 ? (
        <p>{t('empty')}</p>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {sorted.map((place) => (
            <li key={place.location} className="rounded-lg border border-border bg-bg-card p-4">
              <p className="font-semibold">{place.location}</p>
              {place.km === null ? null : (
                <p className="font-mono text-xs text-text-secondary">
                  {t('distance', { km: kilometres.format(place.km) })}
                </p>
              )}
              <ul className="mt-2 space-y-1 text-sm">
                {place.races.map((race) => (
                  <li key={race.name}>
                    <Link href={raceHref(race.name)} className="underline underline-offset-4">
                      {race.name}
                    </Link>{' '}
                    · {t('on_sale', { count: race.count })}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      )}

      {unplaced.length > 0 ? (
        <section>
          <h2 className="text-sm font-semibold">{t('unplaced')}</h2>
          <ul className="mt-2 space-y-1 text-sm">
            {unplaced.map((race) => (
              <li key={race.name}>
                <Link href={raceHref(race.name)} className="underline underline-offset-4">
                  {race.name}
                </Link>{' '}
                · {t('on_sale', { count: race.count })}
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
