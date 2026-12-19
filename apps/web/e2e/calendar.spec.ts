import { expect, test } from '@playwright/test';

test('the calendar lists races and the search narrows them down', async ({ page }) => {
  await page.goto('/calendario');
  await expect(page).toHaveURL(/\/calendario\/\d{4}$/);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Carreras de España');

  const items = page.getByRole('link', { name: 'Ver dorsales' });
  const total = await items.count();
  expect(total).toBeGreaterThan(5);

  await page.getByRole('searchbox').fill('valencia');
  await expect(page).toHaveURL(/q=valencia/);
  expect(await items.count()).toBeLessThan(total);

  await page.getByRole('button', { name: 'Quitar filtros' }).click();
  expect(await items.count()).toBe(total);
});

test('the calendar is reachable from the menu', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('navigation').getByRole('link', { name: 'Calendario' }).first().click();
  await expect(page).toHaveURL(/\/calendario\/\d{4}$/);
});
