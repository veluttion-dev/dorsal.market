import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Kmbio',
    short_name: 'Kmbio',
    start_url: '/',
    display: 'standalone',
    theme_color: '#E63B2E',
    background_color: '#FEF7F5',
    icons: [
      { src: '/brand/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/brand/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
  };
}
