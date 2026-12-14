import { useTranslations } from 'next-intl';
import type { ReactNode } from 'react';

export interface LegalSection {
  id: string;
  title: string;
  body: ReactNode;
}

/**
 * Armazón de las páginas legales. Son un borrador: los huecos entre corchetes los rellena el
 * titular, y el texto debe revisarlo un profesional antes de publicarse.
 */
export function LegalPage({ title, sections }: { title: string; sections: LegalSection[] }) {
  const t = useTranslations('legal');
  return (
    <main className="container mx-auto max-w-3xl px-4 py-12">
      <h1 className="display text-5xl sm:text-6xl">{title}</h1>
      <p className="mt-4 rounded-md border-2 border-dashed border-coral px-4 py-3 text-sm">
        {t('draft')}
      </p>
      <nav aria-label={t('index')} className="mt-6">
        <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
          {sections.map(({ id, title: name }) => (
            <li key={id}>
              <a href={`#${id}`} className="font-bold underline underline-offset-4">
                {name}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      {sections.map(({ id, title: name, body }) => (
        <section key={id} id={id} className="mt-8 scroll-mt-24 space-y-3 text-text-secondary">
          <h2 className="text-xl font-bold text-text-primary">{name}</h2>
          {body}
        </section>
      ))}
    </main>
  );
}
