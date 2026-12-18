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
  // La imagen para historias lee la fuente del logo desde disco.
  outputFileTracingIncludes: { '/dorsales/[id]/historia': ['./assets/fonts/**'] },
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
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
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

export default withNextIntl(config);
