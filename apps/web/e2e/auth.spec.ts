import { expect, test } from '@playwright/test';
import { gotoWithMock, signInThroughLoginPage, waitForMock } from './helpers/auth';

test('demo credentials login lands on the profile page in local mock mode', async ({ page }) => {
  await signInThroughLoginPage(page);
});

test('local mock registration creates a user and lands on profile completion', async ({ page }) => {
  const email = `ana.e2e.${Date.now()}@example.com`;

  await page.goto('/registro?callbackUrl=/perfil/completar');
  await waitForMock(page);
  await page.reload();
  await waitForMock(page);
  await page.getByLabel(/nombre completo/i).fill('Ana Garcia');
  await page.getByLabel(/email/i).fill(email);
  await page.getByLabel('Documento de identidad', { exact: true }).fill('12345678Z');
  await page.getByLabel(/genero/i).selectOption('female');
  await page.getByLabel(/fecha de nacimiento/i).fill('1990-01-02');
  await page.getByLabel(/password/i).fill('password123');
  await page.getByRole('button', { name: /crear cuenta demo/i }).click();

  await expect(page).toHaveURL(/\/perfil\/completar$/);
  await expect(page.getByRole('heading', { name: /completar perfil/i })).toBeVisible();
});

test('a signed-in user reaches the purchases and sales history from the user menu', async ({
  page,
}) => {
  await signInThroughLoginPage(page);
  await gotoWithMock(page, '/dorsales');
  const item = page.getByRole('menuitem', { name: 'Mis compras' });
  // Un clic anterior a la hidratación no abre el menú: se repite hasta que se ve.
  await expect(async () => {
    await page.getByRole('button', { name: /Menú\ de\ usuario:/i }).click();
    await expect(item).toBeVisible({ timeout: 2_000 });
  }).toPass();
  await item.click();
  await expect(page).toHaveURL(/\/perfil\/historial$/);
});
