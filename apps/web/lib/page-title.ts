import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';

/** `generateMetadata` para las páginas que solo necesitan su título (clave de `page_title`). */
export function pageTitle(key: string) {
  return async (): Promise<Metadata> => {
    const t = await getTranslations('page_title');
    // Como objeto: un título suelto en un `layout` dejaría sin sufijo a las páginas que cuelgan de él.
    return { title: { default: t(key), template: '%s · Kmbio' } };
  };
}
