import 'server-only';
import spainCities from '@/features/dorsals/data/spain-cities.json';
import worldCities from '@/features/dorsals/data/world-cities.json';
import { getServerApi } from '@/lib/api';
import type { DorsalSummary } from '@dorsal/schemas';
import { groupByPlace } from './places';

// Tope de páginas de 100: con más anuncios habrá que pedir al back el recuento por localidad.
const MAX_PAGES = 10;

export async function getPlacesWithDorsals() {
  const api = await getServerApi();
  const dorsals: DorsalSummary[] = [];
  for (let page = 1; page <= MAX_PAGES; page += 1) {
    const result = await api.dorsals.search({ page, page_size: 100 });
    dorsals.push(...result.items);
    if (page >= result.total_pages) break;
  }
  return groupByPlace(dorsals, spainCities, worldCities);
}
