import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { getTranslations } from 'next-intl/server';
import Link from 'next/link';

interface GuideStep {
  title: string;
  body: string;
}

export async function Guide({
  eyebrow,
  title,
  intro,
  steps,
  cta,
}: {
  eyebrow: string;
  title: string;
  intro: string;
  steps: GuideStep[];
  cta: { href: string; label: string };
}) {
  const t = await getTranslations('guide');

  return (
    <main className="container mx-auto max-w-3xl px-4 py-12">
      <p className="text-xs font-semibold uppercase tracking-wider text-accent">{eyebrow}</p>
      <h1 className="display mt-2 text-5xl sm:text-6xl">{title}</h1>
      <p className="mt-3 text-lg text-text-secondary">{intro}</p>

      {/* El paso 0 va antes de empezar: no todas las carreras dejan ceder el dorsal. */}
      <ol className="mt-10">
        {steps.map((step, i) => (
          <li
            key={step.title}
            className="relative flex gap-4 pb-6 last:pb-0 last:after:hidden after:absolute after:bottom-0 after:left-[18px] after:top-9 after:w-1 after:bg-border"
          >
            <span
              className={cn(
                'relative z-10 flex size-10 shrink-0 items-center justify-center rounded-full font-mono text-sm font-bold',
                i === 0
                  ? 'bg-coral-button text-on-coral'
                  : 'border-[3px] border-coral bg-bg-primary',
              )}
            >
              {i}
            </span>
            <div className="pt-1.5">
              <h2 className="font-bold leading-tight">{step.title}</h2>
              <p className="mt-1 text-text-secondary">{step.body}</p>
            </div>
          </li>
        ))}
      </ol>

      <div className="mt-10 flex flex-col items-start gap-4 rounded-lg border-2 border-coral bg-coral-subtle/40 p-6 sm:flex-row sm:items-center sm:justify-between">
        <p className="font-semibold">{t('ready')}</p>
        <Link href={cta.href}>
          <Button size="lg">{cta.label}</Button>
        </Link>
      </div>
    </main>
  );
}
