import { withSentryConfig } from '@sentry/nextjs';
import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin('./i18n/request.ts');
const backendApiUrl = (process.env.BACKEND_API_URL ?? 'http://localhost:8000').replace(/\/$/, '');
const backendUrl = new URL(backendApiUrl);
const isLocalHttpBackend =
  backendUrl.protocol === 'http:' && ['localhost', '127.0.0.1'].includes(backendUrl.hostname);

const config: NextConfig = {
  reactStrictMode: true,
  typedRoutes: true,
  experimental: { viewTransition: true },
  // Solo dev: permite abrir `pnpm dev` desde el móvil por un túnel de Cloudflare. Sin esto Next bloquea
  // el websocket de HMR y los recursos de dev del otro origen, la hidratación falla y los botones no responden.
  allowedDevOrigins: ['*.trycloudflare.com'],
  transpilePackages: [
    '@dorsal/ui-tokens',
    '@dorsal/schemas',
    '@dorsal/api-client',
    '@dorsal/domain',
  ],
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: '**' },
      ...(isLocalHttpBackend
        ? [
            {
              protocol: 'http' as const,
              hostname: backendUrl.hostname,
              port: backendUrl.port,
              pathname: '/local-dev-photos/**',
            },
          ]
        : []),
    ],
    // Local back only: its photos are served from a loopback address, which next/image refuses by default.
    ...(isLocalHttpBackend ? { dangerouslyAllowLocalIP: true } : {}),
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(self)' },
        ],
      },
    ];
  },
  async rewrites() {
    return [
      {
        source: '/backend-api/:path*',
        destination: `${backendApiUrl}/:path*`,
      },
    ];
  },
};

// Los source maps solo se suben cuando el despliegue tiene token; sin él el build no cambia.
const sentryAuthToken = process.env.SENTRY_AUTH_TOKEN;

export default withSentryConfig(withNextIntl(config), {
  ...(process.env.SENTRY_ORG ? { org: process.env.SENTRY_ORG } : {}),
  ...(process.env.SENTRY_PROJECT ? { project: process.env.SENTRY_PROJECT } : {}),
  ...(sentryAuthToken ? { authToken: sentryAuthToken } : {}),
  sourcemaps: { disable: !sentryAuthToken },
  silent: !process.env.CI,
  telemetry: false,
});
