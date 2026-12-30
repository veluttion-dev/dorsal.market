import { User } from 'lucide-react';
import { useTranslations } from 'next-intl';

/** El momento que se recuerda: el dorsal pasa de manos y el pago queda liberado. */
export function ReleasedMoment({ role }: { role: 'buyer' | 'seller' }) {
  const t = useTranslations('released');
  return (
    <div className="space-y-3 rounded-lg border-2 border-ink bg-paper p-4 text-center text-ink">
      <div aria-hidden="true" className="relative mx-auto h-16 max-w-xs">
        <User className="absolute left-0 top-1/2 size-9 -translate-y-1/2" />
        <User className="absolute right-0 top-1/2 size-9 -translate-y-1/2" />
        <span className="bib-handover absolute top-1/2 grid h-11 w-14 -translate-y-1/2 place-items-center rounded-sm border-t-8 border-coral bg-white font-mono text-sm font-bold shadow-card">
          KM
        </span>
      </div>
      <p className="display text-3xl">{t(`${role}_title`)}</p>
      <p className="text-sm">{t(`${role}_body`)}</p>
    </div>
  );
}
