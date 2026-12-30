'use client';
import { cn } from '@/lib/utils';
import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';

// Cuatro grupos, para que todo quepa a la vista; dentro, las páginas de cada uno.
const GROUPS = [
  {
    key: 'account',
    sections: [
      { href: '/perfil', key: 'data' },
      { href: '/perfil/valoraciones', key: 'ratings' },
    ],
  },
  {
    key: 'activity',
    sections: [
      { href: '/perfil/anuncios', key: 'listings' },
      { href: '/perfil/historial', key: 'history' },
      { href: '/perfil/disputas', key: 'disputes' },
    ],
  },
  {
    key: 'money',
    sections: [
      { href: '/perfil/cartera', key: 'wallet' },
      { href: '/perfil/cobros', key: 'payouts' },
    ],
  },
  {
    key: 'news',
    sections: [
      { href: '/perfil/notificaciones', key: 'notifications' },
      { href: '/perfil/alertas', key: 'alerts' },
    ],
  },
] as const;

function isActive(pathname: string, href: string): boolean {
  return href === '/perfil' ? pathname === href : pathname.startsWith(href);
}

/** «Completar perfil» es un paso del registro: sin submenú. */
const FLOW_PATH = '/perfil/completar';

/** Cabecera del perfil con su submenú; cada sección es una ruta con su propia vista. */
export function ProfileShell({ children }: { children: ReactNode }) {
  const t = useTranslations('profile');
  const pathname = usePathname();

  if (pathname.startsWith(FLOW_PATH)) return <>{children}</>;

  const current =
    GROUPS.find((group) => group.sections.some(({ href }) => isActive(pathname, href))) ??
    GROUPS[0];

  return (
    <div className="space-y-6">
      <h1 className="display text-5xl">{t('title')}</h1>
      <nav aria-label={t('sections_label')} className="space-y-3">
        <ul className="grid grid-cols-4 border-b-2 border-border">
          {GROUPS.map((group) => (
            <li key={group.key}>
              <Link
                href={group.sections[0].href}
                aria-current={group === current ? 'true' : undefined}
                className={cn(
                  '-mb-0.5 flex min-h-11 items-center justify-center border-b-4 px-1 text-sm font-bold transition-colors',
                  group === current
                    ? 'border-coral text-text-primary'
                    : 'border-transparent text-text-secondary hover:text-text-primary',
                )}
              >
                {t(`group_${group.key}`)}
              </Link>
            </li>
          ))}
        </ul>
        <ul className="flex flex-wrap gap-2">
          {current.sections.map(({ href, key }) => {
            const active = isActive(pathname, href);
            return (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'flex min-h-11 items-center rounded-full border px-4 text-sm font-medium transition-colors',
                    active
                      ? 'border-text-primary bg-text-primary text-bg-primary'
                      : 'border-border text-text-secondary hover:text-text-primary',
                  )}
                >
                  {t(`section_${key}`)}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      <div>{children}</div>
    </div>
  );
}
