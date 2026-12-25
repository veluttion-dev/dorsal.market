import { type Page, expect } from '@playwright/test';
import { encode } from 'next-auth/jwt';
import type { BackendUser } from './backend';

const SESSION_COOKIE = 'authjs.session-token';
const SEED_USER_ID = '550e8400-e29b-41d4-a716-446655440001';
const E2E_AUTH_SECRET = process.env.NEXTAUTH_SECRET ?? 'e2e-auth-secret-at-least-16-chars';

interface SignInOptions {
  userId?: string;
  name?: string;
  email?: string;
  authToken?: string;
}

export async function signInAsDemoUser(page: Page, options: SignInOptions = {}) {
  const userId = options.userId ?? SEED_USER_ID;
  const payload = {
    sub: userId,
    userId,
    name: options.name ?? 'Carlos Martinez',
    email: options.email ?? 'demo@dorsal.market',
    ...(options.authToken ? { authToken: options.authToken } : {}),
  };

  const sessionToken = await encode({
    secret: E2E_AUTH_SECRET,
    salt: SESSION_COOKIE,
    token: payload,
  });

  await page.context().addCookies([
    {
      name: SESSION_COOKIE,
      value: sessionToken,
      domain: 'localhost',
      path: '/',
      httpOnly: true,
      sameSite: 'Lax',
      secure: false,
      expires: Math.floor(Date.now() / 1000) + 60 * 60,
    },
  ]);
}

export async function signInWithBackendToken(
  page: Page,
  user: BackendUser,
  authToken: string,
): Promise<void> {
  await signInAsDemoUser(page, {
    userId: user.id,
    email: user.email,
    name: [user.first_name, user.last_name].filter(Boolean).join(' ') || user.email,
    authToken,
  });
}

/**
 * Espera a que el mock de la API (MSW) controle la página. Al salir de una página, MSW puede dar de
 * baja su worker; la siguiente carga sin él y MSW la recarga para recuperarlo. Actuar antes de esa
 * recarga pierde el clic o aborta la navegación.
 */
export async function waitForMock(page: Page) {
  await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller));
}

/** `goto` para los tests con la API simulada: no sigue hasta que la página está estable. */
export async function gotoWithMock(page: Page, path: string) {
  await page.goto(path);
  await waitForMock(page);
}

/** Entra con el botón «Entrar como demo» y espera a que el perfil esté listo. */
export async function signInThroughLoginPage(page: Page) {
  await gotoWithMock(page, '/login?callbackUrl=/perfil');
  await page.getByRole('button', { name: /entrar como demo/i }).click();
  // Se compara la ruta porque la URL del login también termina en `/perfil`.
  await page.waitForURL((url) => url.pathname === '/perfil', { timeout: 20_000 });
  await waitForMock(page);
  await expect(page.getByRole('heading', { level: 1, name: 'Perfil' })).toBeVisible();
}
