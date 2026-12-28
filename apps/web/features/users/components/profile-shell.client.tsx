'use client';
import { cn } from '@/lib/utils';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { type ReactNode, useCallback, useEffect, useRef, useState } from 'react';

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

const ARROW_CLASS =
  'absolute top-0 z-10 flex h-11 w-9 items-center justify-center bg-bg-primary text-text-primary';

/** Submenú desplazable: con flechas en el lado donde quedan secciones sin ver. */
function SectionScroller({ pathname, children }: { pathname: string; children: ReactNode }) {
  const t = useTranslations('profile');
  const ref = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ left: false, right: false });

  const measure = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    const left = el.scrollLeft > 1;
    const right = el.scrollLeft + el.clientWidth < el.scrollWidth - 1;
    setEdges((prev) => (prev.left === left && prev.right === right ? prev : { left, right }));
  }, []);

  // La sección abierta se deja a la vista al entrar y al cambiar de ruta.
  // biome-ignore lint/correctness/useExhaustiveDependencies: `pathname` marca el cambio de sección.
  useEffect(() => {
    const el = ref.current;
    const active = el?.querySelector<HTMLElement>('[aria-current="page"]');
    if (el && active) el.scrollLeft = active.offsetLeft - (el.clientWidth - active.clientWidth) / 2;
    measure();
  }, [pathname, measure]);

  useEffect(() => {
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [measure]);

  const move = (direction: -1 | 1) =>
    ref.current?.scrollBy({ left: direction * ref.current.clientWidth * 0.7, behavior: 'smooth' });

  return (
    <div className="relative">
      {edges.left && (
        <button
          type="button"
          aria-label={t('sections_previous')}
          onClick={() => move(-1)}
          className={cn(ARROW_CLASS, '-left-2 border-r border-border')}
        >
          <ChevronLeft aria-hidden="true" className="size-5" />
        </button>
      )}
      <div ref={ref} onScroll={measure} className="overflow-x-auto">
        {children}
      </div>
      {edges.right && (
        <button
          type="button"
          aria-label={t('sections_next')}
          onClick={() => move(1)}
          className={cn(ARROW_CLASS, '-right-2 border-l border-border')}
        >
          <ChevronRight aria-hidden="true" className="size-5" />
        </button>
      )}
    </div>
  );
}

/** Cabecera del perfil con su submenú; cada sección es una ruta con su propia vista. */
export function ProfileShell({ children }: { children: ReactNode }) {
  const t = useTranslations('profile');
  const pathname = usePathname();

  if (pathname.startsWith(FLOW_PATH)) return <>{children}</>;

  return (
    <div className="space-y-6">
      <h1 className="display text-5xl">{t('title')}</h1>
      <nav aria-label={t('sections_label')}>
        <SectionScroller pathname={pathname}>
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
        </SectionScroller>
      </nav>
      <div>{children}</div>
    </div>
  );
}
