import path from 'node:path';
import { expect, test } from '@playwright/test';
import { signInAsDemoUser } from './helpers/auth';

test('unauthenticated users are redirected away from publishing', async ({ page }) => {
  await page.goto('/vender');
  await expect(page).toHaveURL(/\/login/);
});

test('publishing a dorsal asks to share it and then opens its detail page', async ({ page }) => {
  await signInAsDemoUser(page);
  await page.goto('/vender');

  await page.setInputFiles('input[type="file"]', path.join(__dirname, 'fixtures/dorsal.jpg'));
  // Antes de subirla se encuadra; después la vista previa sustituye al editor.
  await page.getByRole('button', { name: 'Usar esta foto' }).click();
  await expect(page.getByAltText('Vista previa del dorsal')).toBeVisible();

  const next = page.getByRole('button', { name: 'Siguiente' });
  await next.click();
  await page.fill('#race_name', 'E2E Race');
  await page.fill('#bib_number', '999');
  await page.fill('#race_date', '2027-06-01');
  await page.selectOption('#location_province', 'Madrid');
  await page.selectOption('#location', 'Madrid, Madrid');
  await page.selectOption('#distance', '10k');
  await next.click();
  await next.click();
  await page.fill('#price_amount', '40');
  await next.click();
  await page.fill('#contact_phone', '600000000');

  await page.getByRole('button', { name: 'Publicar dorsal' }).click();
  const share = page.getByRole('dialog', { name: /Compártelo/ });
  await expect(share).toBeVisible();
  await expect(share.getByText('WhatsApp')).toBeVisible();
  await share.getByRole('button', { name: 'Ahora no, ver mi dorsal' }).click();
  await page.waitForURL(/\/dorsales\/[a-f0-9-]+$/);
  await expect(page.getByRole('heading', { level: 1, name: 'E2E Race' })).toBeVisible();
});
