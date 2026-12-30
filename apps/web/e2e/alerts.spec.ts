import { type Page, expect, test } from '@playwright/test';
import { gotoWithMock, signInThroughLoginPage } from './helpers/auth';

// Las alertas van con MSW en los e2e (el módulo `alerts` no está en NEXT_PUBLIC_REAL_API_MODULES).
// El mock de la API vive en la memoria de la página: un `goto` entero lo vaciaría, así que se navega dentro de la app.
async function clickAlertsTab(page: Page) {
  const sections = page.getByRole('navigation', { name: /secciones del perfil/i });
  // Primero el grupo (Avisos) y dentro, la página.
  await sections.getByRole('link', { name: 'Avisos' }).click();
  await sections.getByRole('link', { name: 'Alertas' }).click();
  await expect(page).toHaveURL(/\/perfil\/alertas$/);
}

async function openAlertsTab(page: Page) {
  await page.getByRole('button', { name: /^menú de usuario/i }).click();
  await page.getByRole('menuitem', { name: 'Perfil' }).click();
  await clickAlertsTab(page);
}

test('signed-out users are sent to log in from «Avisarme» and come back', async ({ page }) => {
  await page.goto('/calendario');
  await expect(page).toHaveURL(/\/calendario\/\d{4}$/);
  const calendarUrl = page.url();

  await page
    .getByRole('link', { name: /inicia sesión para recibir avisos de/i })
    .first()
    .click();

  await expect(page).toHaveURL(/\/login\?callbackUrl=/);
  expect(decodeURIComponent(page.url())).toContain(new URL(calendarUrl).pathname);
});

test('a user follows a race from the calendar and manages the alert in the profile', async ({
  page,
}) => {
  await signInThroughLoginPage(page);
  await gotoWithMock(page, '/calendario');
  await expect(page).toHaveURL(/\/calendario\/\d{4}$/);

  const follow = page.getByRole('button', { name: /^avisarme cuando haya dorsales de/i }).first();
  await expect(follow).toBeEnabled();
  const label = (await follow.getAttribute('aria-label')) ?? '';
  const race = label.replace(/^avisarme cuando haya dorsales de /i, '');
  expect(race.length).toBeGreaterThan(2);

  await page
    .getByRole('button', { name: `Avisarme cuando haya dorsales de ${race}` })
    .first()
    .click();
  await expect(
    page.getByRole('button', { name: `Dejar de recibir avisos de ${race}` }).first(),
  ).toBeVisible();

  // La alerta aparece en el perfil.
  await openAlertsTab(page);
  await expect(page.getByRole('heading', { level: 2, name: 'Alertas de carrera' })).toBeVisible();
  const row = page.getByRole('main').getByRole('listitem').filter({ hasText: race });
  await expect(row).toBeVisible();
  await expect(row.getByText('Activa')).toBeVisible();

  await row.getByRole('button', { name: /^pausar la alerta/i }).click();
  await expect(row.getByText('En pausa')).toBeVisible();
  await row.getByRole('button', { name: /^reanudar la alerta/i }).click();
  await expect(row.getByText('Activa')).toBeVisible();

  await row.getByRole('button', { name: /^borrar la alerta/i }).click();
  await expect(page.getByRole('main').getByRole('listitem').filter({ hasText: race })).toHaveCount(
    0,
  );
  await expect(page.getByText('Todavía no sigues ninguna carrera')).toBeVisible();
});

test('a user adds an alert by typing the race name in the profile', async ({ page }) => {
  await signInThroughLoginPage(page);
  await clickAlertsTab(page);

  await page.getByLabel('Carrera que quieres seguir').fill('Maratón Valencia');
  await page.getByRole('button', { name: 'Seguir carrera' }).click();
  await expect(
    page.getByRole('main').getByRole('listitem').filter({ hasText: 'Maratón Valencia' }),
  ).toBeVisible();

  await page.getByLabel('Carrera que quieres seguir').fill('!!');
  await page.getByRole('button', { name: 'Seguir carrera' }).click();
  await expect(page.getByRole('main').getByRole('alert')).toContainText(
    'Escribe al menos 3 letras o números.',
  );
});

test('searching a race with no dorsals offers to be told when one is listed', async ({ page }) => {
  await page.goto('/dorsales?race_name=Carrera%20Inexistente%20Zzz');

  await expect(page.getByText('No hay dorsales con esos filtros.')).toBeVisible();
  await expect(
    page.getByText('¿No encuentras dorsales de «Carrera Inexistente Zzz»?'),
  ).toBeVisible();
  // Sin sesión, el botón lleva a iniciarla.
  await expect(
    page.getByRole('link', { name: /inicia sesión para recibir avisos de/i }),
  ).toBeVisible();
});
