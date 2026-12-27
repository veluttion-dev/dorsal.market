import { getCalendarYears } from '@/features/calendar/server/get-races';
import { searchDorsals } from '@/features/dorsals/server/search';
import type { MetadataRoute } from 'next';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';
const PAGES = [
  '/',
  '/dorsales',
  ...getCalendarYears().map((year) => `/calendario/${year}`),
  '/como-funciona',
  '/guias/comprar',
  '/guias/vender',
  '/acerca',
  '/faq',
  '/contacto',
  '/privacidad',
  '/cookies',
  '/terminos',
];
// Tope para que un catálogo grande no convierta el mapa en cientos de peticiones.
const MAX_PAGES = 20;

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const paths = [...PAGES];
  // Si el catálogo no responde, el mapa sale solo con las páginas fijas.
  for (let page = 1; page <= MAX_PAGES; page += 1) {
    const result = await searchDorsals({ page, page_size: 100 }).catch(() => null);
    if (!result) break;
    paths.push(...result.items.map((dorsal) => `/dorsales/${dorsal.id}`));
    if (page >= result.total_pages) break;
  }
  return paths.map((path) => ({ url: new URL(path, SITE_URL).toString() }));
}
