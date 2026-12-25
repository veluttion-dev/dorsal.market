import { expect, test } from '@playwright/test';
import { gotoWithMock } from './helpers/auth';
import { gotoBeforeHydration } from './helpers/hydration';

test('the calendar lists races and the search narrows them down', async ({ page }) => {
  await gotoWithMock(page, '/calendario');
  await expect(page).toHaveURL(/\/calendario\/\d{4}$/);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Carreras de España');

  const items = page.getByRole('link', { name: 'Ver dorsales' });
  // Con el esqueleto de carga la lista llega por streaming: se espera a la primera tarjeta.
  await expect(items.first()).toBeVisible();
  const total = await items.count();
  expect(total).toBeGreaterThan(5);

  await page.getByRole('searchbox').pressSequentially('valencia');
  await expect(page).toHaveURL(/q=valencia/);
  await expect.poll(() => items.count()).toBeLessThan(total);

  await page.getByRole('button', { name: 'Quitar filtros' }).click();
  await expect(items).toHaveCount(total);
});

test('a search typed before the calendar hydrates is applied', async ({ page }) => {
  const hydrate = await gotoBeforeHydration(page, '/calendario');
  await page.getByRole('searchbox').fill('valencia');
  hydrate();
  await expect(page).toHaveURL(/q=valencia/);
});

test('the calendar is reachable from the menu', async ({ page }) => {
  await gotoWithMock(page, '/');
  await page.getByRole('navigation').getByRole('link', { name: 'Calendario' }).first().click();
  await expect(page).toHaveURL(/\/calendario\/\d{4}$/);
});
