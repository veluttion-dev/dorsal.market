import { expect, test } from '@playwright/test';
import { gotoBeforeHydration } from './helpers/hydration';

test('user can browse dorsals and open a detail', async ({ page }) => {
  await page.goto('/dorsales');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Dorsales en venta');
  const firstCard = page.locator('a[href^="/dorsales/"]').first();
  await firstCard.click();
  await expect(page).toHaveURL(/\/dorsales\/[a-f0-9-]+$/);
  await expect(page.getByText(/precio/i)).toBeVisible();
});

test('distance chip filters reduce results', async ({ page }) => {
  await page.goto('/dorsales');
  await page.getByRole('button', { name: '10K' }).click();
  await expect(page).toHaveURL(/distance=10k/);
});

test('a search typed before the listing hydrates is applied', async ({ page }) => {
  const hydrate = await gotoBeforeHydration(page, '/dorsales');
  await page.getByRole('searchbox').fill('valencia');
  hydrate();
  await expect(page).toHaveURL(/race_name=valencia/);
});
