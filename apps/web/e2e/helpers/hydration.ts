import type { Page } from '@playwright/test';

/**
 * Carga la página reteniendo su JavaScript, para actuar sobre el HTML del servidor antes de que React
 * lo hidrate (lo que le pasa a quien escribe con una conexión lenta). Devuelve la función que lo suelta.
 */
export async function gotoBeforeHydration(page: Page, path: string) {
  let release = () => {};
  const held = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route('**/_next/static/**/*.js*', async (route) => {
    await held;
    await route.continue();
  });
  await page.goto(path, { waitUntil: 'commit' });
  return release;
}
