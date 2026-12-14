import { Providers } from '@/components/providers';
import { INTRO_GATE } from '@/features/home/lib/intro-gate';
import type { Metadata } from 'next';
import { NextIntlClientProvider } from 'next-intl';
import { getLocale, getMessages, getTranslations } from 'next-intl/server';
import { Archivo, Doto, Space_Mono } from 'next/font/google';
import Script from 'next/script';
import type { ReactNode } from 'react';
import './globals.css';

const archivo = Archivo({
  subsets: ['latin'],
  axes: ['wdth'],
  variable: '--font-archivo',
  display: 'swap',
});
const doto = Doto({ subsets: ['latin'], variable: '--font-doto', display: 'swap' });
const spaceMono = Space_Mono({
  subsets: ['latin'],
  weight: ['400', '700'],
  variable: '--font-space-mono',
  display: 'swap',
});

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('meta');
  return {
    title: { default: 'dorsal.market', template: '%s · dorsal.market' },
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
      data-theme="dark"
      className={`${archivo.variable} ${spaceMono.variable} ${doto.variable}`}
      suppressHydrationWarning
    >
      <body>
        <Script id="intro-gate" strategy="beforeInteractive">
          {INTRO_GATE}
        </Script>
        <NextIntlClientProvider locale={locale} messages={messages}>
          <Providers>{children}</Providers>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
