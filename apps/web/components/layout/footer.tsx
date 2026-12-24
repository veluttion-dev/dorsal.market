import { getTranslations } from 'next-intl/server';
import Link from 'next/link';
import { Wordmark } from './brand-mark';

export async function Footer() {
  const t = await getTranslations('footer');

  const COLUMNS = [
    {
      title: t('col_platform'),
      links: [
        { href: '/dorsales', label: t('link_explore') },
        { href: '/calendario', label: t('link_calendar') },
        { href: '/vender', label: t('link_sell') },
        { href: '/acerca', label: t('link_about') },
      ],
    },
    {
      title: t('col_guides'),
      links: [
        { href: '/guias/comprar', label: t('link_guide_buy') },
        { href: '/guias/vender', label: t('link_guide_sell') },
      ],
    },
    {
      title: t('col_help'),
      links: [
        { href: '/faq', label: t('link_faq') },
        { href: '/acerca#tarifas', label: t('link_fees') },
        { href: '/contacto', label: t('link_contact') },
        { href: '/privacidad', label: t('link_privacy') },
        { href: '/cookies', label: t('link_cookies') },
        { href: '/terminos', label: t('link_terms') },
      ],
    },
    {
      title: t('col_account'),
      links: [
        { href: '/login', label: t('link_login') },
        { href: '/registro', label: t('link_register') },
      ],
    },
  ];

  return (
    <footer className="mt-16 border-t-2 border-dashed border-border bg-bg-secondary">
      <div className="container mx-auto grid gap-10 px-4 py-12 sm:grid-cols-2 lg:grid-cols-[1.5fr_repeat(4,1fr)]">
        <div className="space-y-3">
          <Wordmark className="text-2xl" />
          <p className="max-w-xs text-sm text-text-secondary">{t('tagline')}</p>
        </div>

        {COLUMNS.map((col) => (
          <nav key={col.title} aria-label={col.title} className="space-y-3">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-text-muted">
              {col.title}
            </h2>
            <ul className="space-y-2">
              {col.links.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-text-secondary transition-colors hover:text-accent"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>

      <div className="border-t border-border">
        <div className="container mx-auto flex flex-col items-center justify-between gap-2 px-4 py-5 text-xs text-text-muted sm:flex-row">
          <p>
            {t('copyright', { year: new Date().getFullYear() })}{' '}
            <a
              href="https://veluttion.es"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-text-secondary transition-colors hover:text-accent"
            >
              Veluttion
            </a>
          </p>
          <p>{t('trust')}</p>
        </div>
      </div>
    </footer>
  );
}
