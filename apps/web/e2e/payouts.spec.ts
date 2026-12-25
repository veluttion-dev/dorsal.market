import { expect, test } from '@playwright/test';
import { gotoWithMock, signInThroughLoginPage } from './helpers/auth';

test('returning from Stripe checks the account by itself and shows the payouts ready', async ({
  page,
}) => {
  await signInThroughLoginPage(page);

  await gotoWithMock(page, '/vender/onboarding?status=complete');
  await expect(page.getByText('Cuenta lista para cobrar')).toBeVisible({ timeout: 15_000 });

  await expect(page.getByText(/aquí tienes el estado actualizado/i)).toBeVisible();
  await expect(page.getByRole('link', { name: 'Publicar un dorsal' })).toHaveAttribute(
    'href',
    '/vender',
  );
  await expect(page.getByRole('button', { name: /configurar pagos/i })).toHaveCount(0);
});
