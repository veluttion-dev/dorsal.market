import { defineConfig, devices } from '@playwright/test';

const e2eAuthSecret = process.env.NEXTAUTH_SECRET ?? 'e2e-auth-secret-at-least-16-chars';
const backendApiUrl = process.env.BACKEND_API_URL ?? 'http://localhost:8000';
const publicBackendApiUrl = process.env.NEXT_PUBLIC_BACKEND_API_URL ?? backendApiUrl;
const REAL_BACKEND_DIR = 'real-backend';
// Con E2E_WEB_PORT el front de los e2e corre en su propio puerto y nunca reutiliza el :3000 del usuario.
const customWebPort = process.env.E2E_WEB_PORT;
const webPort = Number(customWebPort ?? 3000);
const webUrl = `http://localhost:${webPort}`;
const baseURL = process.env.BASE_URL ?? webUrl;

// El Catalog no tiene mock MSW: los e2e levantan el catálogo falso en el puerto de BACKEND_API_URL.
// Con un back ya escuchando ahí en local se reutiliza; con tokens del back real no se arranca.
const catalogUrl = new URL(backendApiUrl);
const useMockCatalog = catalogUrl.hostname === 'localhost' && !process.env.E2E_SELLER_TOKEN;
const mockCatalog = {
  command: 'node ../../scripts/mock-catalog/server.mjs',
  env: { MOCK_CATALOG_PORT: catalogUrl.port || '8000' },
  url: new URL('/api/v1/dorsals', catalogUrl).href,
  reuseExistingServer: !process.env.CI,
};

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: [['html', { open: 'never' }], ['list']],
  // `next dev` compila cada ruta la primera vez que se visita: en frío pasa de los 5 s por defecto.
  expect: { timeout: 15_000 },
  use: {
    baseURL,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
      testIgnore: `**/${REAL_BACKEND_DIR}/**`,
    },
    {
      name: 'real-backend',
      use: { ...devices['Desktop Chrome'] },
      testDir: `./e2e/${REAL_BACKEND_DIR}`,
      fullyParallel: false,
      timeout: 180_000,
    },
  ],
  webServer: [
    ...(useMockCatalog ? [mockCatalog] : []),
    {
      command: `pnpm exec next dev --port ${webPort}`,
      env: {
        NEXT_PUBLIC_REAL_API_MODULES: 'dorsals',
        ...process.env,
        BACKEND_API_URL: backendApiUrl,
        NEXT_PUBLIC_BACKEND_API_URL: publicBackendApiUrl,
        NEXTAUTH_SECRET: e2eAuthSecret,
        ...(customWebPort ? { NEXTAUTH_URL: webUrl, AUTH_URL: webUrl } : {}),
      },
      url: webUrl,
      reuseExistingServer: !process.env.CI && !customWebPort,
      timeout: 120_000,
    },
  ],
});
