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

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: [['html', { open: 'never' }], ['list']],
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
  webServer: {
    command: `pnpm exec next dev --port ${webPort}`,
    env: {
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
});
