import { type Page, expect, test } from '@playwright/test';

async function signInAsDemo(page: Page) {
  await page.goto('/login?callbackUrl=/perfil');
  await page.getByRole('button', { name: /entrar como demo/i }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Perfil' })).toBeVisible();
}

test('returning from Stripe checks the account by itself and shows the payouts ready', async ({
  page,
}) => {
  await signInAsDemo(page);

  await page.goto('/vender/onboarding?status=complete');

  await expect(page.getByText('Cuenta lista para cobrar')).toBeVisible();
  await expect(page.getByText(/aquí tienes el estado actualizado/i)).toBeVisible();
  await expect(page.getByRole('link', { name: 'Publicar un dorsal' })).toHaveAttribute(
    'href',
    '/vender',
  );
  await expect(page.getByRole('button', { name: /configurar pagos/i })).toHaveCount(0);
});

test('setting up payouts by hand also ends with the status updated, no reload needed', async ({
  page,
}) => {
  await signInAsDemo(page);
  await page.goto('/vender/onboarding');
  await expect(page.getByText('Pendiente de configurar')).toBeVisible();

  const setup = page.getByRole('button', { name: 'Configurar pagos' });
  // Si se pulsa antes de que arranque el mock de la API, la petición se pierde: se reintenta.
  await expect(async () => {
    await setup.click();
    await expect(page.getByText('Cuenta lista para cobrar')).toBeVisible({ timeout: 2000 });
  }).toPass({ timeout: 15_000 });
  await expect(page.getByRole('link', { name: 'Publicar un dorsal' })).toBeVisible();
});
