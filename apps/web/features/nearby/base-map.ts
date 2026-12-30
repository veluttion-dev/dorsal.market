import type { Map as LeafletMap } from 'leaflet';
import { feature, mesh } from 'topojson-client';
import type { GeometryCollection, Topology } from 'topojson-specification';

const BORDER = '#E63B2E';
const LAND = '#1A1514';
/** Código ISO 3166-1 de España en Natural Earth. */
const SPAIN_ID = '724';

type Countries = Topology<{ countries: GeometryCollection }>;
type Provinces = Topology<{ provinces: GeometryCollection }>;

/**
 * Fondo del mapa dibujado con fronteras propias (sin mosaicos de terceros): así lleva los colores
 * de la marca y la página no pide nada a otro servidor. España va con más detalle y provincias.
 */
export async function drawBaseMap(L: typeof import('leaflet'), map: LeafletMap) {
  const [world, spain] = await Promise.all([
    import('world-atlas/countries-50m.json').then((m) => m.default as unknown as Countries),
    import('es-atlas/es/provinces.json').then((m) => m.default as unknown as Provinces),
  ]);
  // El mapa pudo desmontarse mientras llegaban los datos.
  if (!map.getContainer().isConnected) return;

  const pane = map.createPane('base');
  pane.style.zIndex = '200';
  const renderer = L.canvas({ pane: 'base' });
  const add = (data: GeoJSON.GeoJSON, style: import('leaflet').PathOptions) =>
    L.geoJSON(data, { interactive: false, style: { ...style, renderer } }).addTo(map);

  const countries = feature(world, world.objects.countries);
  add(
    { ...countries, features: countries.features.filter((country) => country.id !== SPAIN_ID) },
    { color: BORDER, weight: 1, fillColor: LAND, fillOpacity: 1 },
  );
  const { provinces } = spain.objects;
  add(feature(spain, provinces), { stroke: false, fillColor: LAND, fillOpacity: 1 });
  add(
    mesh(spain, provinces, (a, b) => a !== b),
    { color: BORDER, weight: 0.6, opacity: 0.55 },
  );
  add(
    mesh(spain, provinces, (a, b) => a === b),
    { color: BORDER, weight: 1.5 },
  );
}
