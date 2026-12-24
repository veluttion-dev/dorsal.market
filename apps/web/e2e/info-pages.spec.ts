import { expect, test } from '@playwright/test';

test('the footer leads to the About and FAQ pages, and the fees have their own anchor', async ({
  page,
}) => {
  await page.goto('/');
  const footer = page.getByRole('contentinfo');

  await footer.getByRole('link', { name: 'Sobre KMBIO' }).click();
  await expect(page).toHaveURL(/\/acerca$/);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Qué hacemos');
  await expect(
    page.getByRole('heading', { level: 2, name: 'Cómo nos aseguramos de que no haya estafas' }),
  ).toBeVisible();

  await page.getByRole('contentinfo').getByRole('link', { name: 'Comisiones y tarifas' }).click();
  await expect(page).toHaveURL(/\/acerca#tarifas$/);
  await expect(
    page.getByRole('heading', { level: 2, name: 'Comisiones y tarifas' }),
  ).toBeInViewport();
  await expect(page.getByText('Ahora mismo KMBIO no cobra comisión.').first()).toBeVisible();
});

test('FAQ answers open with the keyboard', async ({ page }) => {
  await page.goto('/faq');
  await expect(page.getByRole('heading', { level: 1, name: 'Preguntas frecuentes' })).toBeVisible();

  const question = page.locator('summary', { hasText: '¿Qué pasa con mi dinero cuando compro?' });
  const answer = page.getByText(/Queda en custodia mientras el vendedor cambia la titularidad/);
  await expect(answer).toBeHidden();

  await question.focus();
  await page.keyboard.press('Enter');
  await expect(answer).toBeVisible();
});

test('the new pages are in the sitemap', async ({ request }) => {
  const xml = await (await request.get('/sitemap.xml')).text();
  expect(xml).toContain('/acerca');
  expect(xml).toContain('/faq');
});
