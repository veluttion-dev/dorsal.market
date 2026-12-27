import { type Page, expect, test } from '@playwright/test';
import { signInWithBackendToken } from '../helpers/auth';
import {
  type BackendUser,
  E2E_LOCATION,
  PHOTO_FIXTURE,
  REAL_API_MODULES,
  STRIPE_WEBHOOK_SECRET,
  ensureProfileComplete,
  getDisputeThread,
  getMe,
  getNotifications,
  getTransactionStatus,
  isoDateFromToday,
  openDispute,
  postDorsal,
  publishDorsal,
  publishDorsalBody,
  purchaseUntilTransferSubmitted,
  sendFakePaymentSucceeded,
  trackClientErrors,
  uniqueBibNumber,
  uploadDorsalPhoto,
} from '../helpers/backend';

const SELLER_TOKEN = process.env.E2E_SELLER_TOKEN ?? '';
const BUYER_TOKEN = process.env.E2E_BUYER_TOKEN ?? '';
const ADMIN_TOKEN = process.env.E2E_ADMIN_TOKEN ?? '';

const PRICE = '24.50';
const SHORT_REASON = 'No llegó';
const DISPUTE_REASON = 'El organizador no ha cambiado el titular del dorsal a mi nombre.';
const BUYER_MESSAGE = 'Adjunto el correo del organizador: el dorsal sigue a nombre del vendedor.';
const ADMIN_MESSAGE = 'Gracias. Vendedor, ¿puedes enviar la confirmación del organizador?';
const REFUND_NOTES = 'El organizador confirma que el cambio no se hizo: reembolso íntegro.';
const RELEASE_NOTES = 'La prueba del vendedor muestra el cambio hecho: se libera el pago.';

test.describe.configure({ mode: 'serial' });

async function openUserMenu(page: Page) {
  await page.getByRole('button', { name: /^Menú de usuario:/ }).click();
}

async function resolveAsAdmin(
  page: Page,
  disputeTx: string,
  action: 'Reembolsar al comprador' | 'Liberar pago al vendedor',
  notes: string,
) {
  await page.goto('/admin');
  await expect(page.getByRole('heading', { level: 1, name: 'Disputas' })).toBeVisible();
  const row = page.locator('article').filter({ hasText: `Operación ${disputeTx.slice(0, 8)}` });
  await row.getByRole('link', { name: 'Revisar' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Revisar disputa' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Resumen de la operación' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Prueba del vendedor' })).toBeVisible();
  await expect(page.getByText(disputeTx)).toBeVisible();

  // Puede venir ya asignada del paso anterior.
  const assign = page.getByRole('button', { name: 'Asignármela' });
  if (await assign.isVisible()) await assign.click();
  await expect(page.getByText('La llevas tú')).toBeVisible();
  await page.getByRole('button', { name: action }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  const confirm = dialog.getByRole('button', { name: action });
  await expect(confirm).toBeDisabled();
  await dialog.getByLabel('Notas de la resolución').fill(notes);
  await expect(confirm).toBeEnabled();
  await confirm.click();
  await expect(dialog).toBeHidden();
}

test.describe('disputas y admin contra el back real', () => {
  test.skip(
    !SELLER_TOKEN || !BUYER_TOKEN || !ADMIN_TOKEN || !STRIPE_WEBHOOK_SECRET,
    'Exporta E2E_SELLER_TOKEN, E2E_BUYER_TOKEN, E2E_ADMIN_TOKEN (groups=admin) y E2E_STRIPE_WEBHOOK_SECRET; la API debe correr con PAYMENT_GATEWAY=fake',
  );

  let seller: BackendUser;
  let buyer: BackendUser;
  let admin: BackendUser;
  let raceName: string;
  let bibNumber: string;
  let dorsalId: string;
  let transactionId: string;
  let secondTransactionId: string;

  test.beforeAll(async ({ request }) => {
    expect(process.env.NEXT_PUBLIC_REAL_API_MODULES).toBe(REAL_API_MODULES);
    seller = await getMe(request, SELLER_TOKEN);
    buyer = await ensureProfileComplete(request, BUYER_TOKEN, await getMe(request, BUYER_TOKEN));
    admin = await getMe(request, ADMIN_TOKEN);
    raceName = `Playwright Disputa ${Date.now()}`;
    bibNumber = uniqueBibNumber();
  });

  test('el back rechaza un dorsal con letras o con fecha pasada', async ({ request }) => {
    const photoUrl = await uploadDorsalPhoto(request, SELLER_TOKEN);
    const input = { raceName, priceAmount: PRICE, contactEmail: seller.email };

    const withLetters = await postDorsal(
      request,
      SELLER_TOKEN,
      publishDorsalBody(photoUrl, input, { bib_number: 'PW-123' }),
    );
    expect(withLetters.status(), await withLetters.text()).toBe(422);

    const pastDate = await postDorsal(
      request,
      SELLER_TOKEN,
      publishDorsalBody(photoUrl, input, { race_date: isoDateFromToday(-1) }),
    );
    expect(pastDate.status(), await pastDate.text()).toBe(422);
  });

  test('el vendedor publica desde /vender con dorsal numérico, provincia y ciudad y fecha futura', async ({
    page,
  }) => {
    const errors = trackClientErrors(page);
    await signInWithBackendToken(page, seller, SELLER_TOKEN);
    // La subida usa el token de la sesión del cliente: se espera a que la campana ya lo use.
    const sessionReady = page.waitForResponse(
      (res) => res.url().includes('/api/v1/me/notifications') && res.status() === 200,
    );
    await page.goto('/vender');
    await sessionReady;

    await page.locator('input[type="file"]').setInputFiles(PHOTO_FIXTURE);
    await expect(page.locator('img[src^="blob:"]')).toBeVisible();

    await page.getByLabel('Nombre carrera').fill(raceName);

    const bib = page.getByLabel('Número dorsal');
    await bib.pressSequentially(`AB-${bibNumber}x`);
    await expect(bib).toHaveValue(bibNumber);

    const raceDate = page.getByLabel('Fecha', { exact: true });
    await expect(raceDate).toHaveAttribute('min', isoDateFromToday(0));
    await raceDate.fill(isoDateFromToday(-1));
    await raceDate.blur();
    await expect(
      page.getByText('La fecha de la carrera no puede ser anterior a hoy'),
    ).toBeVisible();
    await raceDate.fill(isoDateFromToday(120));
    await expect(page.getByText('La fecha de la carrera no puede ser anterior a hoy')).toBeHidden();

    const city = page.getByLabel('Ciudad');
    await expect(city).toBeDisabled();
    await page.getByLabel('Provincia').selectOption('Madrid');
    await expect(city).toBeEnabled();
    await city.selectOption(E2E_LOCATION);

    await page.getByLabel('Distancia').selectOption('10k');
    await page.getByLabel('Precio (€)').fill(PRICE);
    await page.getByLabel('Email', { exact: true }).fill(seller.email);

    await page.getByRole('button', { name: 'Publicar dorsal' }).click();
    await page.waitForURL(/\/dorsales\/[0-9a-f-]{36}$/, { timeout: 30_000 });
    dorsalId = new URL(page.url()).pathname.split('/').pop() ?? '';
    await expect(page.getByRole('heading', { level: 1, name: raceName })).toBeVisible();
    await expect(page.getByText(E2E_LOCATION).first()).toBeVisible();

    expect(errors).toEqual([]);
  });

  test('el comprador compra, ve «Mis compras» y abre el recibo', async ({ page, request }) => {
    expect(dorsalId, 'el test de publicar no dejó dorsal').toBeTruthy();
    const errors = trackClientErrors(page);
    await signInWithBackendToken(page, buyer, BUYER_TOKEN);

    await page.goto(`/dorsales/${dorsalId}`);
    await expect(page.getByRole('heading', { level: 1, name: raceName })).toBeVisible();
    await page.getByRole('link', { name: /comprar dorsal/i }).click();
    await expect(page).toHaveURL(/\/compra\/checkout\/[0-9a-f-]{36}$/);
    await expect(page.getByRole('heading', { name: 'Reserva activa' })).toBeVisible({
      timeout: 30_000,
    });

    // Front sin `pk_test` y back con la pasarela falsa: el pago lo confirma el webhook firmado.
    await page.getByRole('button', { name: 'Simular pago' }).click();
    await page.waitForURL(/\/compra\/confirmada\?tx=[0-9a-f-]{36}/, { timeout: 30_000 });
    transactionId = new URL(page.url()).searchParams.get('tx') ?? '';
    await sendFakePaymentSucceeded(request, transactionId);
    await expect
      .poll(() => getTransactionStatus(request, BUYER_TOKEN, 'buyer', transactionId), {
        timeout: 30_000,
      })
      .toBe('PAYMENT_RECEIVED');

    await page.goto('/');
    await openUserMenu(page);
    await expect(page.getByRole('menuitem', { name: 'Admin' })).toHaveCount(0);
    await page.getByRole('menuitem', { name: 'Mis compras' }).click();
    await expect(page).toHaveURL(/\/perfil\/historial$/);
    const row = page.locator('div.rounded-lg').filter({ hasText: raceName }).first();
    await expect(row).toBeVisible({ timeout: 30_000 });
    await row.getByRole('link', { name: 'Ver recibo' }).click();

    await expect(page).toHaveURL(new RegExp(`/compra/${transactionId}/recibo$`));
    await expect(page.getByRole('heading', { level: 1, name: 'Recibo de compra' })).toBeVisible();
    await expect(page.getByText(raceName).first()).toBeVisible();
    await expect(page.getByText(bibNumber).first()).toBeVisible();
    await expect(page.getByText(/24,50/).first()).toBeVisible();

    expect(errors).toEqual([]);
  });

  test('el vendedor marca el cambio y sube la prueba hasta TRANSFER_SUBMITTED', async ({
    page,
    request,
  }) => {
    expect(transactionId, 'el test de compra no dejó transacción').toBeTruthy();
    const errors = trackClientErrors(page);
    await signInWithBackendToken(page, seller, SELLER_TOKEN);
    await page.goto(`/compra/${transactionId}`);

    await page.getByRole('button', { name: 'Aceptar venta' }).click();
    await expect(page.getByText('Cambio marcado como iniciado')).toBeVisible();
    await page.setInputFiles('input[type="file"]', PHOTO_FIXTURE);
    await page.getByRole('button', { name: 'Subir prueba' }).click();
    await expect(page.getByText('Prueba enviada', { exact: true })).toBeVisible();
    await expect
      .poll(() => getTransactionStatus(request, SELLER_TOKEN, 'seller', transactionId), {
        timeout: 30_000,
      })
      .toBe('TRANSFER_SUBMITTED');

    expect(errors).toEqual([]);
  });

  test('el comprador abre la disputa (mínimo 10) y escribe en el hilo', async ({
    page,
    request,
  }) => {
    expect(transactionId, 'el test de compra no dejó transacción').toBeTruthy();
    const errors = trackClientErrors(page);
    await signInWithBackendToken(page, buyer, BUYER_TOKEN);
    await page.goto(`/compra/${transactionId}`);

    await page.getByRole('button', { name: 'Abrir disputa' }).click();
    const dialog = page.getByRole('dialog');
    const reason = dialog.getByLabel('Motivo de la disputa');
    const submit = dialog.getByRole('button', { name: 'Abrir disputa' });
    await expect(dialog.getByText('0/10–1000')).toBeVisible();
    await reason.fill(SHORT_REASON);
    await expect(dialog.getByText(`${SHORT_REASON.length}/10–1000`)).toBeVisible();
    await expect(submit).toBeDisabled();
    await expect(
      dialog.getByText(`te faltan ${10 - SHORT_REASON.length}`, { exact: false }),
    ).toBeVisible();

    await reason.fill(DISPUTE_REASON);
    await expect(dialog.getByText(`${DISPUTE_REASON.length}/10–1000`)).toBeVisible();
    await expect(submit).toBeEnabled();
    await submit.click();
    await expect(page.getByText('Disputa abierta', { exact: true })).toBeVisible();
    await expect
      .poll(() => getTransactionStatus(request, BUYER_TOKEN, 'buyer', transactionId))
      .toBe('IN_DISPUTE');

    const thread = page.locator('#disputa');
    await expect(thread.getByRole('heading', { name: 'Ver estado de la disputa' })).toBeVisible({
      timeout: 30_000,
    });
    await expect(thread.getByText('Abierta', { exact: true })).toBeVisible();
    await expect(thread.getByText(DISPUTE_REASON)).toBeVisible();
    await expect(page.getByRole('button', { name: 'Abrir disputa' })).toHaveCount(0);

    const send = thread.getByRole('button', { name: 'Enviar mensaje' });
    await expect(send).toBeDisabled();
    await thread.getByLabel('Tu respuesta').fill(BUYER_MESSAGE);
    await expect(send).toBeEnabled();
    await send.click();
    await expect(page.getByText('Mensaje enviado', { exact: true })).toBeVisible();
    await expect(thread.getByText(BUYER_MESSAGE)).toBeVisible();

    await page.goto('/perfil/disputas');
    await expect(page.getByRole('heading', { level: 2, name: raceName })).toBeVisible();

    expect(errors).toEqual([]);
  });

  test('un usuario sin grupo admin que abre /admin acaba en la portada', async ({ page }) => {
    await signInWithBackendToken(page, buyer, BUYER_TOKEN);
    await page.goto('/admin');
    await expect(page).toHaveURL(/\/$/);
  });

  test('el admin responde y resuelve a favor del comprador (reembolso)', async ({
    page,
    request,
  }) => {
    expect(transactionId, 'el test de compra no dejó transacción').toBeTruthy();
    const errors = trackClientErrors(page);
    await signInWithBackendToken(page, admin, ADMIN_TOKEN);

    await page.goto('/');
    await expect(page).toHaveURL(/\/admin$/);

    const row = page
      .locator('article')
      .filter({ hasText: `Operación ${transactionId.slice(0, 8)}` });
    await row.getByRole('link', { name: 'Revisar' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Revisar disputa' })).toBeVisible();
    await page.getByRole('button', { name: 'Asignármela' }).click();
    await expect(page.getByText('La llevas tú')).toBeVisible();
    await expect(page.getByText(BUYER_MESSAGE)).toBeVisible();
    await page.getByLabel('Tu respuesta').fill(ADMIN_MESSAGE);
    await page.getByRole('button', { name: 'Enviar mensaje' }).click();
    await expect(page.getByText(ADMIN_MESSAGE)).toBeVisible();
    await expect(page.getByText('En revisión por soporte', { exact: true })).toBeVisible();

    await resolveAsAdmin(page, transactionId, 'Reembolsar al comprador', REFUND_NOTES);
    await expect(
      page.getByText('Disputa resuelta: reembolso al comprador en curso.', { exact: true }),
    ).toBeVisible();
    await expect(page.getByText('Resuelta a favor del comprador', { exact: true })).toBeVisible();
    await expect
      .poll(() => getTransactionStatus(request, BUYER_TOKEN, 'buyer', transactionId), {
        timeout: 30_000,
      })
      .toBe('REFUNDED_TO_BUYER');

    expect(errors).toEqual([]);
  });

  test('comprador y vendedor ven el reembolso en el hilo y en las notificaciones', async ({
    page,
    request,
  }) => {
    expect(transactionId, 'el test de compra no dejó transacción').toBeTruthy();
    const thread = await getDisputeThread(request, BUYER_TOKEN, transactionId);
    expect(thread).toMatchObject({
      status: 'resolved_buyer',
      resolution_notes: REFUND_NOTES,
      can_post: false,
    });
    expect(thread.messages.map((message) => message.author_role)).toEqual(['buyer', 'admin']);

    const errors = trackClientErrors(page);
    await signInWithBackendToken(page, buyer, BUYER_TOKEN);
    await page.goto(`/compra/${transactionId}#disputa`);
    const buyerThread = page.locator('#disputa');
    await expect(
      buyerThread.getByText('Resuelta a favor del comprador', { exact: true }),
    ).toBeVisible({
      timeout: 30_000,
    });
    await expect(buyerThread.getByText(REFUND_NOTES)).toBeVisible();
    await expect(buyerThread.getByText(ADMIN_MESSAGE)).toBeVisible();
    await expect(buyerThread.getByLabel('Tu respuesta')).toHaveCount(0);

    await page.goto('/perfil/notificaciones');
    await expect(
      page.getByRole('heading', { name: 'Disputa resuelta a tu favor' }).first(),
    ).toBeVisible();
    await expect(
      page.getByRole('heading', { name: 'Nuevo mensaje en la disputa' }).first(),
    ).toBeVisible();
    expect(errors).toEqual([]);

    const sellerNotifications = await getNotifications(request, SELLER_TOKEN);
    expect(sellerNotifications).toContainEqual(
      expect.objectContaining({
        title: 'Disputa resuelta a favor del comprador',
        href: `/compra/${transactionId}#disputa`,
      }),
    );
    await signInWithBackendToken(page, seller, SELLER_TOKEN);
    await page.goto(`/compra/${transactionId}#disputa`);
    await expect(
      page.locator('#disputa').getByText('Resuelta a favor del comprador', { exact: true }),
    ).toBeVisible({ timeout: 30_000 });
  });

  test('el admin resuelve otra disputa a favor del vendedor (libera el pago)', async ({
    page,
    request,
  }) => {
    const secondDorsal = await publishDorsal(request, SELLER_TOKEN, {
      raceName: `${raceName} (2)`,
      priceAmount: PRICE,
      contactEmail: seller.email,
    });
    secondTransactionId = await purchaseUntilTransferSubmitted(
      request,
      { buyer: BUYER_TOKEN, seller: SELLER_TOKEN },
      secondDorsal,
    );
    await openDispute(request, BUYER_TOKEN, secondTransactionId, DISPUTE_REASON);

    const errors = trackClientErrors(page);
    await signInWithBackendToken(page, admin, ADMIN_TOKEN);
    await resolveAsAdmin(page, secondTransactionId, 'Liberar pago al vendedor', RELEASE_NOTES);
    await expect(
      page.getByText('Disputa resuelta: pago liberado al vendedor.', { exact: true }),
    ).toBeVisible();
    await expect(page.getByText('Resuelta a favor del vendedor', { exact: true })).toBeVisible();
    await expect
      .poll(() => getTransactionStatus(request, SELLER_TOKEN, 'seller', secondTransactionId), {
        timeout: 30_000,
      })
      .toBe('RELEASED_TO_SELLER');
    expect(errors).toEqual([]);

    await signInWithBackendToken(page, seller, SELLER_TOKEN);
    await page.goto(`/compra/${secondTransactionId}#disputa`);
    const sellerThread = page.locator('#disputa');
    await expect(
      sellerThread.getByText('Resuelta a favor del vendedor', { exact: true }),
    ).toBeVisible({
      timeout: 30_000,
    });
    await expect(sellerThread.getByText(RELEASE_NOTES)).toBeVisible();
    await page.goto('/perfil/notificaciones');
    await expect(
      page.getByRole('heading', { name: 'Disputa resuelta a tu favor' }).first(),
    ).toBeVisible();

    const buyerNotifications = await getNotifications(request, BUYER_TOKEN);
    expect(buyerNotifications).toContainEqual(
      expect.objectContaining({
        title: 'Disputa resuelta a favor del vendedor',
        href: `/compra/${secondTransactionId}#disputa`,
      }),
    );
  });
});
