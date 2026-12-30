'use client';
import { ScrollRow } from '@/components/ui/scroll-row.client';
import { cn } from '@/lib/utils';
import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';

const SECTIONS = [
  { href: '/perfil', key: 'data' },
  { href: '/perfil/anuncios', key: 'listings' },
  { href: '/perfil/historial', key: 'history' },
  { href: '/perfil/valoraciones', key: 'ratings' },
  { href: '/perfil/cobros', key: 'payouts' },
  { href: '/perfil/cartera', key: 'wallet' },
  { href: '/perfil/alertas', key: 'alerts' },
  { href: '/perfil/disputas', key: 'disputes' },
  { href: '/perfil/notificaciones', key: 'notifications' },
] as const;

/** «Completar perfil» es un paso del registro: sin submenú. */
const FLOW_PATH = '/perfil/completar';

/** Cabecera del perfil con su submenú; cada sección es una ruta con su propia vista. */
export function ProfileShell({ children }: { children: ReactNode }) {
  const t = useTranslations('profile');
  const pathname = usePathname();

  if (pathname.startsWith(FLOW_PATH)) return <>{children}</>;

  return (
    <div className="space-y-6">
      <h1 className="display text-5xl">{t('title')}</h1>
      <nav aria-label={t('sections_label')}>
        <ScrollRow
          activeKey={pathname}
          previousLabel={t('sections_previous')}
          nextLabel={t('sections_next')}
        >
          <ul className="flex min-w-max gap-1 border-b-2 border-border">
            {SECTIONS.map(({ href, key }) => {
              const active = href === '/perfil' ? pathname === href : pathname.startsWith(href);
              return (
                <li key={href}>
                  <Link
                    href={href}
                    aria-current={active ? 'page' : undefined}
                    className={cn(
                      '-mb-0.5 flex min-h-11 items-center whitespace-nowrap border-b-4 px-4 text-sm font-bold transition-colors',
                      active
                        ? 'border-coral text-text-primary'
                        : 'border-transparent text-text-secondary hover:text-text-primary',
                    )}
                  >
                    {t(`section_${key}`)}
                  </Link>
                </li>
              );
            })}
          </ul>
        </ScrollRow>
      </nav>
      <div>{children}</div>
    </div>
  );
}
