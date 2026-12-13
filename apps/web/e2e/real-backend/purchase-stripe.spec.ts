import { expect, test } from '@playwright/test';
import { signInWithBackendToken } from '../helpers/auth';
import {
  type BackendUser,
  PHOTO_FIXTURE,
  REAL_API_MODULES,
  ensureProfileComplete,
  getMe,
  getReviewsPage,
  getTransactionStatus,
  publishDorsal,
  trackClientErrors,
} from '../helpers/backend';

const SELLER_TOKEN = process.env.E2E_SELLER_TOKEN ?? '';
const BUYER_TOKEN = process.env.E2E_BUYER_TOKEN ?? '';
const RELEASE = process.env.E2E_RELEASE === '1';
const STRIPE_FRAME = 'iframe[title*="Secure payment input frame"]';
const REVIEW_COMMENT = 'Compra e2e contra el back real';

test.describe.configure({ mode: 'serial' });

test.describe('compra contra el back real', () => {
  test.skip(
    !SELLER_TOKEN || !BUYER_TOKEN,
    'Exporta E2E_SELLER_TOKEN y E2E_BUYER_TOKEN (scripts/issue_local_token.py del back)',
  );

  let seller: BackendUser;
  let buyer: BackendUser;
  let dorsalId: string;
  let raceName: string;
  let transactionId: string;

  test.beforeAll(async ({ request }) => {
    expect(process.env.NEXT_PUBLIC_REAL_API_MODULES).toBe(REAL_API_MODULES);
    seller = await getMe(request, SELLER_TOKEN);
    buyer = await ensureProfileComplete(request, BUYER_TOKEN, await getMe(request, BUYER_TOKEN));
    const stamp = Date.now();
    raceName = `Playwright Real ${stamp}`;
    dorsalId = await publishDorsal(request, SELLER_TOKEN, {
      raceName,
      priceAmount: '19.99',
      contactEmail: seller.email,
    });
  });

  test('el comprador paga con 4242 y la transaccion llega a PAYMENT_RECEIVED', async ({
    page,
    request,
  }) => {
    const errors = trackClientErrors(page);
    await signInWithBackendToken(page, buyer, BUYER_TOKEN);

    await page.goto(`/dorsales/${dorsalId}`);
    await expect(page.getByRole('heading', { level: 1, name: raceName })).toBeVisible();
    if (seller.first_name && seller.last_name) {
      await expect(page.getByText(`${seller.first_name} ${seller.last_name}`)).toBeVisible();
    }

    await page.getByRole('link', { name: /comprar dorsal/i }).click();
    await expect(page).toHaveURL(/\/compra\/checkout\/[0-9a-f-]{36}$/);
    await expect(page.getByRole('heading', { name: /reserva tu dorsal/i })).toBeVisible();

    const card = page.frameLocator(STRIPE_FRAME).first();
    const cardNumber = card.locator('input[name="number"]');
    await expect(cardNumber).toBeVisible({ timeout: 30_000 });
    await cardNumber.fill('4242424242424242');
    await card.locator('input[name="expiry"]').fill('12 / 34');
    await card.locator('input[name="cvc"]').fill('123');
    const postalCode = card.locator('input[name="postalCode"]');
    if (await postalCode.isVisible()) {
      await postalCode.fill('28001');
    }

    await page.getByRole('button', { name: /^pagar$/i }).click();
    await page.waitForURL(/\/compra\/confirmada\?tx=[0-9a-f-]{36}/, { timeout: 60_000 });
    transactionId = new URL(page.url()).searchParams.get('tx') ?? '';
    expect(transactionId).not.toBe('');

    await expect
      .poll(() => getTransactionStatus(request, BUYER_TOKEN, 'buyer', transactionId), {
        timeout: 90_000,
        intervals: [2_000],
      })
      .toBe('PAYMENT_RECEIVED');
    await expect(page.getByText(/estado actual: pago recibido/i)).toBeVisible({ timeout: 30_000 });

    await page.goto(`/compra/${transactionId}`);
    await expect(page.getByRole('heading', { name: /seguimiento/i })).toBeVisible();
    await expect(page.getByText('Pago recibido').first()).toBeVisible();

    expect(errors).toEqual([]);
  });

  test('el vendedor marca el cambio y sube la prueba hasta TRANSFER_SUBMITTED', async ({
    page,
    request,
  }) => {
    expect(transactionId, 'el test de pago no dejo transaccion').toBeTruthy();
    const errors = trackClientErrors(page);
    await signInWithBackendToken(page, seller, SELLER_TOKEN);
    await page.goto(`/compra/${transactionId}`);

    await page.getByRole('button', { name: 'Marcar cambio iniciado' }).click();
    await expect(page.getByText('Cambio marcado como iniciado')).toBeVisible();
    await expect
      .poll(() => getTransactionStatus(request, SELLER_TOKEN, 'seller', transactionId), {
        timeout: 30_000,
      })
      .toBe('TRANSFER_IN_PROGRESS');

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

  test('el comprador confirma, se libera al vendedor y deja su review', async ({
    page,
    request,
  }) => {
    test.skip(!RELEASE, 'E2E_RELEASE=1 y un vendedor con Connect de test real (caso 11 de E)');
    expect(transactionId, 'el test de pago no dejo transaccion').toBeTruthy();
    const errors = trackClientErrors(page);
    await signInWithBackendToken(page, buyer, BUYER_TOKEN);
    await page.goto(`/compra/${transactionId}`);

    await page.getByRole('button', { name: 'Confirmar cambio' }).click();
    await page.getByRole('button', { name: 'Sí, liberar el pago' }).click();
    await expect(page.getByText('Cambio confirmado')).toBeVisible();
    await expect
      .poll(() => getTransactionStatus(request, BUYER_TOKEN, 'buyer', transactionId), {
        timeout: 60_000,
      })
      .toBe('RELEASED_TO_SELLER');

    await page.reload();
    await page.getByLabel('Comentario').fill(REVIEW_COMMENT);
    await page.getByRole('button', { name: 'Guardar valoracion' }).click();
    await expect(page.getByText('Valoracion guardada')).toBeVisible();

    const reviews = await getReviewsPage(request, seller.id);
    expect(reviews.items).toContainEqual(
      expect.objectContaining({
        transaction_id: transactionId,
        reviewer_id: buyer.id,
        rating: 5,
        comment: REVIEW_COMMENT,
      }),
    );

    expect(errors).toEqual([]);
  });
});
