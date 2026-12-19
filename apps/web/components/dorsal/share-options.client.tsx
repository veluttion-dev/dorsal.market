'use client';
import { BrandIcon, type BrandIconName } from '@/components/dorsal/brand-icons';
import { Button } from '@/components/ui/button';
import {
  STORY_APP_LINK,
  type StoryNetwork,
  isMobileDevice,
  storyImagePath,
} from '@/features/dorsals/lib/share-actions';
import { type ShareNetwork, buildShareLinks } from '@/features/dorsals/lib/share-links';
import { cn } from '@/lib/utils';
import { Check, Copy, Mail, MoreHorizontal } from 'lucide-react';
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
 * Las redes y el enlace para compartir un dorsal. WhatsApp, Facebook, X y Telegram abren su
 * app por su enlace de compartir (en el móvil, la app instalada lo recoge). Instagram y TikTok
 * no admiten enlaces: se comparte la imagen vertical del dorsal por el menú del sistema y,
 * donde el navegador no puede, se descarga y se abre la app.
 */
export function ShareOptions({
  dorsalId,
  race,
  distance,
  price,
  active = true,
}: {
  dorsalId: string;
  race: string;
  distance: string;
  price: string;
  /** La imagen se prepara solo cuando las opciones están a la vista. */
  active?: boolean;
}) {
  const t = useTranslations('share');
  const [url, setUrl] = useState('');
  const [copied, setCopied] = useState(false);
  const [canNativeShare, setCanNativeShare] = useState(false);
  const [mobile, setMobile] = useState(false);
  const [story, setStory] = useState<File | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const storyPath = storyImagePath(dorsalId);
  const text = t('text', { race, distance, price });

  useEffect(() => {
    setUrl(`${window.location.origin}/dorsales/${dorsalId}`);
    setCanNativeShare(typeof navigator.share === 'function');
    setMobile(isMobileDevice(navigator.userAgent));
  }, [dorsalId]);

  // La imagen se prepara antes: compartir un archivo exige hacerlo dentro del mismo toque.
  useEffect(() => {
    if (!active || story) return;
    let cancelled = false;
    fetch(storyPath)
      .then((response) => (response.ok ? response.blob() : Promise.reject(response.status)))
      .then((blob) => {
        if (!cancelled) {
          setStory(new File([blob], `kmbio-${dorsalId}.png`, { type: 'image/png' }));
        }
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [active, story, storyPath, dorsalId]);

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

  async function shareStory(network: StoryNetwork) {
    // Sin esperar: tanto el portapapeles como el menú nativo piden el gesto del usuario.
    void copyLink(true);
    if (story && navigator.canShare?.({ files: [story] })) {
      toast.info(t('story_shared_hint', { network }));
      try {
        await navigator.share({ files: [story] });
      } catch {
        // La persona cerró el menú: no hay nada que deshacer.
      }
      return;
    }
    // El navegador no comparte archivos: se descarga la imagen y, en el móvil, se abre la app.
    const anchor = document.createElement('a');
    anchor.href = story ? URL.createObjectURL(story) : storyPath;
    anchor.download = `kmbio-${dorsalId}.png`;
    anchor.click();
    if (story) setTimeout(() => URL.revokeObjectURL(anchor.href), 1000);
    if (mobile) {
      toast.success(t('story_open_app', { network }));
      setTimeout(() => {
        window.location.href = STORY_APP_LINK[network];
      }, 900);
    } else {
      toast.success(t('story_downloaded', { network }));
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
          <button type="button" onClick={() => shareStory('Instagram')} className={tileClass}>
            <Tile tile="bg-gradient-to-tr from-[#FEDA75] via-[#D62976] to-[#4F5BD5] text-white">
              <BrandIcon name="instagram" />
            </Tile>
            {t('instagram')}
          </button>
        </li>
        <li>
          <button type="button" onClick={() => shareStory('TikTok')} className={tileClass}>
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
