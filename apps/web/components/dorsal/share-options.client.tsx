'use client';
import { BrandIcon, type BrandIconName } from '@/components/dorsal/brand-icons';
import { Button } from '@/components/ui/button';
import {
  DM_INBOX_LINK,
  type DmNetwork,
  isMobileDevice,
} from '@/features/dorsals/lib/share-actions';
import { type ShareNetwork, buildShareLinks } from '@/features/dorsals/lib/share-links';
import { cn } from '@/lib/utils';
import { Check, Copy, ImageDown, Mail, MoreHorizontal } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { type ReactNode, useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';

const LINKS: { network: ShareNetwork; label: string; icon: BrandIconName; tile: string }[] = [
  { network: 'whatsapp', label: 'WhatsApp', icon: 'whatsapp', tile: 'bg-[#25D366] text-white' },
  { network: 'facebook', label: 'Facebook', icon: 'facebook', tile: 'bg-[#0866FF] text-white' },
  { network: 'x', label: 'X', icon: 'x', tile: 'bg-ink text-white ring-1 ring-white/20' },
  { network: 'telegram', label: 'Telegram', icon: 'telegram', tile: 'bg-[#26A5E4] text-white' },
];

const tileClass =
  'flex min-h-11 w-full flex-col items-center gap-1.5 rounded-lg p-2 text-center text-xs font-semibold transition hover:bg-bg-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral';

function Tile({ tile, children }: { tile: string; children: ReactNode }) {
  return (
    <span className={cn('grid size-12 place-items-center rounded-full [&_svg]:size-6', tile)}>
      {children}
    </span>
  );
}

/**
 * Las redes y el enlace para compartir un dorsal. WhatsApp, Facebook, X y Telegram abren su app por su
 * enlace de compartir. Instagram y TikTok no tienen ese enlace: se copia el mensaje y se abren sus mensajes
 * directos, donde se elige el contacto y se pega. «Más opciones» usa el menú del sistema del móvil.
 */
export function ShareOptions({
  dorsalId,
  race,
  distance,
  price,
}: {
  dorsalId: string;
  race: string;
  distance: string;
  price: string;
}) {
  const t = useTranslations('share');
  const [url, setUrl] = useState('');
  const [copied, setCopied] = useState(false);
  const [canNativeShare, setCanNativeShare] = useState(false);
  const [mobile, setMobile] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const text = t('text', { race, distance, price });

  useEffect(() => {
    setUrl(`${window.location.origin}/dorsales/${dorsalId}`);
    setCanNativeShare(typeof navigator.share === 'function');
    setMobile(isMobileDevice(navigator.userAgent));
  }, [dorsalId]);

  const links = url ? buildShareLinks({ url, text, title: race }) : null;

  async function copyLink(quiet = false) {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      if (!quiet) toast.success(t('copied'));
      return true;
    } catch {
      if (!quiet) {
        toast.error(t('copy_failed'));
        inputRef.current?.select();
      }
      return false;
    }
  }

  async function shareByMessage(network: DmNetwork) {
    // El mensaje (texto + enlace) queda en el portapapeles para pegarlo en el chat que se elija.
    let copiedOk = false;
    try {
      await navigator.clipboard.writeText(`${text} ${url}`);
      copiedOk = true;
    } catch {
      // Sin portapapeles se abre igualmente la app; el enlace sigue visible abajo.
    }
    toast.success(t(copiedOk ? 'dm_copied' : 'dm_open', { network }));
    if (mobile) {
      window.location.href = DM_INBOX_LINK[network];
    } else {
      window.open(DM_INBOX_LINK[network], '_blank', 'noopener,noreferrer');
    }
  }

  async function nativeShare() {
    try {
      await navigator.share({ title: race, text, url });
    } catch {
      // Cancelado.
    }
  }

  return (
    <div className="space-y-4">
      <ul className="grid grid-cols-4 gap-1">
        {LINKS.map(({ network, label, icon, tile }) => (
          <li key={network}>
            <a
              href={links?.[network] ?? '#'}
              target="_blank"
              rel="noopener noreferrer"
              className={tileClass}
            >
              <Tile tile={tile}>
                <BrandIcon name={icon} />
              </Tile>
              {label}
            </a>
          </li>
        ))}
        <li>
          <button
            type="button"
            onClick={() => void shareByMessage('Instagram')}
            className={tileClass}
          >
            <Tile tile="bg-gradient-to-tr from-[#FEDA75] via-[#D62976] to-[#4F5BD5] text-white">
              <BrandIcon name="instagram" />
            </Tile>
            Instagram
          </button>
        </li>
        <li>
          <button type="button" onClick={() => void shareByMessage('TikTok')} className={tileClass}>
            <Tile tile="bg-ink text-white ring-1 ring-white/20">
              <BrandIcon name="tiktok" />
            </Tile>
            TikTok
          </button>
        </li>
        <li>
          <a href={links?.email ?? '#'} className={tileClass}>
            <Tile tile="bg-bg-elevated text-text-primary">
              <Mail />
            </Tile>
            {t('email')}
          </a>
        </li>
        {canNativeShare ? (
          <li>
            <button type="button" onClick={nativeShare} className={tileClass}>
              <Tile tile="bg-bg-elevated text-text-primary">
                <MoreHorizontal />
              </Tile>
              {t('more')}
            </button>
          </li>
        ) : null}
      </ul>

      <Button asChild variant="outline" className="min-h-11 w-full gap-2">
        <a href={`/dorsales/${dorsalId}/historia`} download>
          <ImageDown aria-hidden="true" />
          {t('download_story')}
        </a>
      </Button>

      <div className="flex gap-2 rounded-lg border-2 border-border p-1.5">
        <label htmlFor={`share-url-${dorsalId}`} className="sr-only">
          {t('copy_link')}
        </label>
        <input
          id={`share-url-${dorsalId}`}
          ref={inputRef}
          readOnly
          value={url}
          onFocus={(event) => event.currentTarget.select()}
          className="min-h-11 min-w-0 flex-1 border-0 bg-transparent px-2 font-mono text-xs focus:ring-0"
        />
        <Button type="button" onClick={() => copyLink()} className="min-h-11 shrink-0 gap-2">
          {copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
          {t('copy_link')}
        </Button>
      </div>
    </div>
  );
}
