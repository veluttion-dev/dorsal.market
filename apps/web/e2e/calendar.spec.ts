import { expect, test } from '@playwright/test';

test('the calendar lists races and the search narrows them down', async ({ page }) => {
  await page.goto('/calendario');
  await expect(page).toHaveURL(/\/calendario\/\d{4}$/);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Carreras de España');

  const items = page.getByRole('link', { name: 'Ver dorsales' });
  // Con el esqueleto de carga la lista llega por streaming: se espera a la primera tarjeta.
  await expect(items.first()).toBeVisible();
  const total = await items.count();
  expect(total).toBeGreaterThan(5);

  // Si se escribe antes de hidratar, el evento se pierde: se reintenta hasta que la URL cambia.
  await expect(async () => {
    const search = page.getByRole('searchbox');
    await search.fill('');
    await search.pressSequentially('valencia');
    await expect(page).toHaveURL(/q=valencia/, { timeout: 1000 });
  }).toPass();
  expect(await items.count()).toBeLessThan(total);

  await page.getByRole('button', { name: 'Quitar filtros' }).click();
  expect(await items.count()).toBe(total);
});

test('the calendar is reachable from the menu', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('navigation').getByRole('link', { name: 'Calendario' }).first().click();
  await expect(page).toHaveURL(/\/calendario\/\d{4}$/);
});
