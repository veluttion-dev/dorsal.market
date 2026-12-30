// Mock del backend Catalog para desarrollo local, sin dependencias.
//
// Las páginas de dorsales (portada, detalle, checkout, sitemap) se renderizan en el
// servidor de Next, donde MSW del navegador no intercepta nada. Este servidor
// ocupa el lugar del Catalog real en :8000 con datos de prueba en memoria.
//
//   pnpm mock:catalog            # http://localhost:8000
//   MOCK_CATALOG_PORT=8001 pnpm mock:catalog
//
// Endpoints: GET /api/v1/dorsals, GET /api/v1/dorsals/:id, POST /api/v1/dorsals,
// POST /api/v1/dorsals/photos y las fotos en /local-dev-photos/* (la ruta que
// next.config.ts ya admite para next/image con el back local).
//
// Los users/transactions/reviews siguen mockeados por MSW (NEXT_PUBLIC_REAL_API_MODULES=dorsals).

import { randomUUID } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { createServer } from 'node:http';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const PORT = Number(process.env.MOCK_CATALOG_PORT ?? 8000);
const HOST = `http://localhost:${PORT}`;
const PHOTOS_DIR = join(dirname(fileURLToPath(import.meta.url)), 'photos');

// Mismo id que `SEED_USER_ID` de packages/api-client/src/msw/store.ts (demo@dorsal.market):
// los dorsales con este vendedor son "los tuyos" y no se pueden comprar a uno mismo.
const DEMO_USER_ID = '550e8400-e29b-41d4-a716-446655440001';
// No puede ser el demo ni el comprador de los e2e (…002): nadie compra su propio dorsal.
const OTHER_SELLER_ID = '550e8400-e29b-41d4-a716-446655440003';
const OTHER_SELLER_NAME = 'Lucía Vendedora';

const photo = (name) => `${HOST}/local-dev-photos/${name}.jpg`;

const inDays = (n) => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  const pad = (x) => String(x).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

const items = (o = {}) => ({
  chip: true,
  shirt: false,
  bag: false,
  medal: false,
  refreshments: false,
  ...o,
});
const reqs = (o = {}) => ({
  requires_estimated_time: false,
  requires_shirt_size: false,
  requires_emergency_contact: false,
  fixed_shirt_size: null,
  ...o,
});

// id fijo y legible: URLs estables entre reinicios (/dorsales/<id>).
const id = (n) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;

const now = new Date().toISOString();

function seed() {
  const base = {
    seller_id: OTHER_SELLER_ID,
    seller_name: OTHER_SELLER_NAME,
    status: 'published',
    contact_phone: '612345678',
    contact_email: 'vendedor@example.com',
    sale_reason: null,
    created_at: now,
    updated_at: now,
  };
  return [
    {
      ...base,
      id: id(1),
      race_name: 'Maratón de Madrid',
      race_date: inDays(95),
      location: 'Madrid, Madrid',
      distance: '42k',
      price_amount: 95,
      photo_url: photo('madrid'),
      bib_number: '12045',
      start_corral: 'Cajón B',
      included_items: items({ shirt: true, bag: true, medal: true, refreshments: true }),
      purchase_requirements: reqs({
        requires_estimated_time: true,
        requires_emergency_contact: true,
      }),
      sale_reason: 'Una lesión me impide llegar a la salida.',
    },
    {
      ...base,
      id: id(2),
      race_name: 'Medio Maratón de Valencia',
      race_date: inDays(40),
      location: 'Valencia, Valencia',
      distance: '21k',
      price_amount: 45,
      photo_url: photo('valencia'),
      bib_number: '8231',
      start_corral: null,
      included_items: items({ shirt: true, medal: true }),
      purchase_requirements: reqs({ requires_shirt_size: true }),
    },
    {
      ...base,
      id: id(3),
      race_name: 'Trail Sierra de Guadarrama',
      race_date: inDays(21),
      location: 'Cercedilla, Madrid',
      distance: 'trail',
      price_amount: 60,
      photo_url: photo('trail'),
      bib_number: '457',
      start_corral: null,
      included_items: items({ bag: true, refreshments: true }),
      purchase_requirements: reqs({ requires_emergency_contact: true }),
      sale_reason: 'Cambio de planes por trabajo.',
    },
    {
      ...base,
      id: id(4),
      race_name: '10K Barcelona Ciutat',
      race_date: inDays(9),
      location: 'Barcelona, Barcelona',
      distance: '10k',
      price_amount: 18.5,
      photo_url: photo('bcn'),
      bib_number: '3310',
      start_corral: 'Salida 2',
      included_items: items({ shirt: true }),
      purchase_requirements: reqs({ fixed_shirt_size: 'M' }),
    },
    {
      ...base,
      id: id(5),
      race_name: 'Maratón de Sevilla',
      race_date: inDays(60),
      location: 'Sevilla, Sevilla',
      distance: '42k',
      price_amount: 120,
      photo_url: photo('sevilla'),
      bib_number: '21870',
      start_corral: 'Cajón A',
      included_items: items({ shirt: true, medal: true, refreshments: true }),
      purchase_requirements: reqs({ requires_estimated_time: true }),
      contact_phone: null,
    },
    {
      ...base,
      id: id(6),
      race_name: '5K Solidaria Bilbao',
      race_date: inDays(3),
      location: 'Bilbao, Bizkaia',
      distance: '5k',
      price_amount: 8,
      photo_url: photo('bilbao'),
      bib_number: '905',
      start_corral: null,
      included_items: items({ medal: true }),
      contact_email: null,
    },
    // Del usuario demo: sirve para ver "mis dorsales" y que no se pueda comprar a uno mismo.
    {
      ...base,
      id: id(7),
      seller_id: DEMO_USER_ID,
      seller_name: 'Carlos Martinez',
      race_name: 'Media Maratón de Zaragoza',
      race_date: inDays(75),
      location: 'Zaragoza, Zaragoza',
      distance: '21k',
      price_amount: 38,
      photo_url: photo('valencia'),
      bib_number: '6120',
      start_corral: null,
      included_items: items({ shirt: true, medal: true }),
    },
    // Ya vendido y cancelado: estados no publicados (solo visibles por URL directa).
    {
      ...base,
      id: id(8),
      status: 'sold',
      race_name: 'Cursa dels Nassos',
      race_date: inDays(30),
      location: 'Barcelona, Barcelona',
      distance: '10k',
      price_amount: 22,
      photo_url: photo('bcn'),
      bib_number: '1500',
      start_corral: null,
      included_items: items(),
    },
    {
      ...base,
      id: id(9),
      status: 'cancelled',
      race_name: 'Ironman 70.3 Vitoria',
      race_date: inDays(150),
      location: 'Vitoria-Gasteiz, Álava',
      distance: 'ironman',
      price_amount: 250,
      photo_url: photo('bilbao'),
      bib_number: '77',
      start_corral: null,
      included_items: items({ shirt: true, medal: true, bag: true }),
    },
  ];
}

const dorsals = seed();

const SUMMARY_KEYS = [
  'id',
  'race_name',
  'race_date',
  'location',
  'distance',
  'price_amount',
  'photo_url',
  'status',
];
const pick = (o, keys) => Object.fromEntries(keys.map((k) => [k, o[k]]));

const norm = (s) =>
  String(s ?? '')
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();

function search(params) {
  const distances = params.getAll('distance');
  const name = norm(params.get('race_name'));
  const location = norm(params.get('location'));
  const priceMin = params.get('price_min');
  const priceMax = params.get('price_max');
  const dateFrom = params.get('date_from');
  const dateTo = params.get('date_to');

  let rows = dorsals.filter((d) => d.status === 'published');
  if (name) rows = rows.filter((d) => norm(d.race_name).includes(name));
  if (location) rows = rows.filter((d) => norm(d.location).includes(location));
  if (distances.length) rows = rows.filter((d) => distances.includes(d.distance));
  if (priceMin) rows = rows.filter((d) => d.price_amount >= Number(priceMin));
  if (priceMax) rows = rows.filter((d) => d.price_amount <= Number(priceMax));
  if (dateFrom) rows = rows.filter((d) => d.race_date >= dateFrom);
  if (dateTo) rows = rows.filter((d) => d.race_date <= dateTo);

  const sortBy = params.get('sort_by') ?? 'race_date';
  const dir = params.get('sort_order') === 'desc' ? -1 : 1;
  rows.sort((a, b) => (a[sortBy] < b[sortBy] ? -dir : a[sortBy] > b[sortBy] ? dir : 0));

  const page = Math.max(1, Number(params.get('page') ?? 1));
  const pageSize = Math.min(100, Math.max(1, Number(params.get('page_size') ?? 20)));
  return {
    items: rows.slice((page - 1) * pageSize, page * pageSize).map((d) => pick(d, SUMMARY_KEYS)),
    total: rows.length,
    page,
    page_size: pageSize,
    total_pages: Math.ceil(rows.length / pageSize),
  };
}

const CORS = {
  'access-control-allow-origin': '*',
  'access-control-allow-headers': '*',
  'access-control-allow-methods': 'GET,POST,PUT,DELETE,OPTIONS',
};

function send(res, status, body, headers = {}) {
  const isBuffer = Buffer.isBuffer(body);
  res.writeHead(status, {
    ...CORS,
    ...(isBuffer ? {} : { 'content-type': 'application/json' }),
    ...headers,
  });
  res.end(isBuffer ? body : JSON.stringify(body));
}

const readBody = (req) =>
  new Promise((resolve) => {
    const chunks = [];
    req.on('data', (c) => chunks.push(c));
    req.on('end', () => resolve(Buffer.concat(chunks)));
  });

const photoNames = new Set(readdirSync(PHOTOS_DIR).map((f) => f.replace(/\.jpg$/, '')));

createServer(async (req, res) => {
  const url = new URL(req.url ?? '/', HOST);
  const path = url.pathname.replace(/\/$/, '');
  console.log(`${req.method} ${req.url}`);

  if (req.method === 'OPTIONS') return send(res, 204, '');

  const photoMatch = path.match(/^\/local-dev-photos\/([\w-]+)\.jpg$/);
  if (req.method === 'GET' && photoMatch) {
    const name = photoMatch[1];
    // Las fotos subidas desde el wizard no se guardan: se sirve una de relleno.
    const file = photoNames.has(name) ? name : 'madrid';
    return send(res, 200, readFileSync(join(PHOTOS_DIR, `${file}.jpg`)), {
      'content-type': 'image/jpeg',
      'cache-control': 'public, max-age=3600',
    });
  }

  if (path === '/api/v1/dorsals' && req.method === 'GET') {
    return send(res, 200, search(url.searchParams));
  }

  if (path === '/api/v1/me/dorsals' && req.method === 'GET') {
    const seller = req.headers['x-user-id'] ?? DEMO_USER_ID;
    const mine = dorsals.filter(
      (d) => d.seller_id === seller && d.status !== 'sold' && d.status !== 'cancelled',
    );
    return send(res, 200, {
      items: mine.map((d) => ({
        ...pick(d, SUMMARY_KEYS),
        transaction_id: null,
        transaction_status: null,
      })),
    });
  }

  const own = path.match(/^\/api\/v1\/me\/dorsals\/([\w-]+?)(\/restore)?$/);
  if (own && (req.method === 'DELETE' || (req.method === 'POST' && own[2]))) {
    const dorsal = dorsals.find((d) => d.id === own[1]);
    if (!dorsal) return send(res, 404, { detail: 'Dorsal no encontrado' });
    const published = url.searchParams.get('publish') === 'true';
    dorsal.status = req.method === 'DELETE' ? 'cancelled' : published ? 'published' : 'draft';
    return send(res, 204);
  }

  if (path === '/api/v1/events' && req.method === 'POST') return send(res, 204, '');

  if (path === '/api/v1/dorsals/photos' && req.method === 'POST') {
    await readBody(req);
    return send(res, 200, { photo_url: photo(`upload-${randomUUID()}`) });
  }

  if (path === '/api/v1/dorsals' && req.method === 'POST') {
    let input;
    try {
      input = JSON.parse((await readBody(req)).toString() || '{}');
    } catch {
      return send(res, 422, { detail: 'JSON inválido' });
    }
    const dorsal = {
      id: randomUUID(),
      status: input.publish ? 'published' : 'draft',
      race_name: input.race_name ?? 'Sin nombre',
      race_date: input.race_date ?? null,
      location: input.location ?? '',
      distance: input.distance ?? 'other',
      price_amount: input.price_amount ?? 0,
      photo_url: input.photo_url,
      bib_number: input.bib_number ?? null,
      start_corral: input.start_corral ?? null,
      included_items: input.included_items ?? items(),
      purchase_requirements: input.purchase_requirements ?? reqs(),
      contact_phone: input.contact?.phone ?? null,
      contact_email: input.contact?.email ?? null,
      sale_reason: input.sale_reason ?? null,
      seller_id: req.headers['x-user-id'] ?? DEMO_USER_ID,
      seller_name: 'Carlos Martinez',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    dorsals.push(dorsal);
    return send(res, 201, { dorsal_id: dorsal.id, status: dorsal.status });
  }

  const detail = path.match(/^\/api\/v1\/dorsals\/([\w-]+)$/);
  if (detail && req.method === 'GET') {
    const d = dorsals.find((x) => x.id === detail[1]);
    if (!d) return send(res, 404, { detail: 'Dorsal no encontrado' });
    // La ficha pública no lleva el contacto del vendedor.
    const { contact_phone, contact_email, ...shown } = d;
    return send(res, 200, shown);
  }

  send(res, 404, { detail: `Mock Catalog: ${req.method} ${path} no implementado` });
}).listen(PORT, () => {
  console.log(`Mock Catalog en ${HOST} (${dorsals.length} dorsales, datos en memoria)`);
});
