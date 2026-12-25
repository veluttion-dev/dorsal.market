import { expect, test } from '@playwright/test';

// Un `loading.tsx` por encima de una página obliga a contestar 200 antes de saber si existe o si
// redirige, y los buscadores se quedan con ese 200.
for (const [path, status] of [
  ['/dorsales/00000000-0000-0000-0000-000000000000', 404],
  ['/dorsales/no-es-un-id', 404],
  ['/calendario/1999', 404],
  ['/calendario', 307],
] as const) {
  test(`${path} responds ${status}`, async ({ request }) => {
    const response = await request.get(path, { maxRedirects: 0 });
    expect(response.status()).toBe(status);
  });
}
