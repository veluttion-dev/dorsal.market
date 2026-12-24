import { expect, test } from '@playwright/test';

test('home renders the KMBIO wordmark', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByText('KMBIO').first()).toBeVisible();
});

test('home does not render script tags from client components', async ({ page }) => {
  const scriptTagErrors: string[] = [];
  page.on('console', (message) => {
    if (message.type() === 'error' && message.text().includes('Encountered a script tag')) {
      scriptTagErrors.push(message.text());
    }
  });

  await page.goto('/');

  expect(scriptTagErrors).toEqual([]);
});

test('theme is light by default and follows the browser when it asks for dark', async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/');
  // No hay interruptor de tema: solo manda la preferencia del navegador.
  await expect(page.getByRole('button', { name: /tema/i })).toHaveCount(0);
  const background = () => page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  expect(await background()).toBe('rgb(244, 244, 242)');

  await page.emulateMedia({ colorScheme: 'dark' });
  expect(await background()).toBe('rgb(17, 17, 17)');

  await page.emulateMedia({ colorScheme: 'no-preference' });
  expect(await background()).toBe('rgb(244, 244, 242)');
});
