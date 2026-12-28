import { Providers } from '@/components/providers';
import type { Metadata, Viewport } from 'next';
import { NextIntlClientProvider } from 'next-intl';
import { getLocale, getMessages, getTranslations } from 'next-intl/server';
import { Anybody, Doto, Onest, Space_Mono } from 'next/font/google';
import type { ReactNode } from 'react';
import './globals.css';

const onest = Onest({ subsets: ['latin'], variable: '--font-onest', display: 'swap' });
// El eje de ancho hace falta: los titulares van al 75 %.
const anybody = Anybody({
  subsets: ['latin'],
  axes: ['wdth'],
  variable: '--font-anybody',
  display: 'swap',
});
const doto = Doto({ subsets: ['latin'], variable: '--font-doto', display: 'swap' });
const spaceMono = Space_Mono({
  subsets: ['latin'],
  weight: ['400', '700'],
  variable: '--font-space-mono',
  display: 'swap',
});

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#fef7f5' },
    { media: '(prefers-color-scheme: dark)', color: '#111111' },
  ],
  colorScheme: 'light dark',
};

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('meta');
  return {
    title: { default: 'Kmbio', template: '%s · Kmbio' },
    applicationName: 'Kmbio',
    description: t('site_description'),
    metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'),
  };
}

export default async function RootLayout({ children }: { children: ReactNode }) {
  const [locale, messages] = await Promise.all([getLocale(), getMessages()]);
  return (
    <html
      data-scroll-behavior="smooth"
      lang={locale}
      className={`${onest.variable} ${spaceMono.variable} ${doto.variable} ${anybody.variable}`}
      suppressHydrationWarning
    >
      <body>
        <NextIntlClientProvider locale={locale} messages={messages}>
          <Providers>{children}</Providers>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
