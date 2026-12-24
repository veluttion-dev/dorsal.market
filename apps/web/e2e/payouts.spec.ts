import { type Page, expect, test } from '@playwright/test';

async function signInAsDemo(page: Page) {
  await page.goto('/login?callbackUrl=/perfil');
  await page.getByRole('button', { name: /entrar como demo/i }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Perfil' })).toBeVisible();
}

// En un runner lento el mock de la API arranca tarde: la primera carga puede abortarse. Cada intento
// vuelve a cargar la página, que arranca el mock de nuevo.
const COLD_START = { timeout: 45_000 };

test('returning from Stripe checks the account by itself and shows the payouts ready', async ({
  page,
}) => {
  await signInAsDemo(page);

  await expect(async () => {
    await page.goto('/vender/onboarding?status=complete');
    await expect(page.getByText('Cuenta lista para cobrar')).toBeVisible({ timeout: 8000 });
  }).toPass(COLD_START);

  await expect(page.getByText(/aquí tienes el estado actualizado/i)).toBeVisible();
  await expect(page.getByRole('link', { name: 'Publicar un dorsal' })).toHaveAttribute(
    'href',
    '/vender',
  );
  await expect(page.getByRole('button', { name: /configurar pagos/i })).toHaveCount(0);
});
