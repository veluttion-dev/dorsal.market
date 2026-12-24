import { type Page, expect, test } from '@playwright/test';

async function signInAsDemo(page: Page) {
  await page.goto('/login?callbackUrl=/perfil');
  await page.getByRole('button', { name: /entrar como demo/i }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Perfil' })).toBeVisible();
}

// En un runner lento el mock de la API arranca tarde: la primera carga puede abortarse o perder la
// petición. Cada intento vuelve a cargar la página, que arranca el mock de nuevo.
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

test('setting up payouts by hand also ends with the status updated, no reload needed', async ({
  page,
}) => {
  await signInAsDemo(page);

  await page.goto('/vender/onboarding');
  let attempt = 0;
  await expect(async () => {
    attempt += 1;
    // Un clic previo a la hidratación se pierde: se reintenta sin recargar y, si el mock no llegó a
    // arrancar, cada cuarto intento recarga la página para empezar de cero.
    if (attempt % 4 === 0) await page.reload();
    await expect(page.getByText('Pendiente de configurar')).toBeVisible({ timeout: 4000 });
    await page.getByRole('button', { name: 'Configurar pagos' }).click();
    await expect(page.getByText('Cuenta lista para cobrar')).toBeVisible({ timeout: 2500 });
  }).toPass(COLD_START);

  await expect(page.getByRole('link', { name: 'Publicar un dorsal' })).toBeVisible();
});
