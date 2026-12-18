/** Redes con enlace de compartir por URL. Instagram y TikTok no tienen: van por imagen. */
export type ShareNetwork = 'whatsapp' | 'facebook' | 'x' | 'telegram' | 'email';

export type ShareContent = {
  /** Enlace absoluto a la ficha del dorsal. */
  url: string;
  /** Frase que acompaña al enlace. */
  text: string;
  /** Asunto del correo. */
  title: string;
};

const enc = encodeURIComponent;

export function buildShareLinks({ url, text, title }: ShareContent): Record<ShareNetwork, string> {
  return {
    whatsapp: `https://wa.me/?text=${enc(`${text} ${url}`)}`,
    facebook: `https://www.facebook.com/sharer/sharer.php?u=${enc(url)}`,
    x: `https://x.com/intent/post?text=${enc(text)}&url=${enc(url)}`,
    telegram: `https://t.me/share/url?url=${enc(url)}&text=${enc(text)}`,
    email: `mailto:?subject=${enc(title)}&body=${enc(`${text}\n\n${url}`)}`,
  };
}
