/**
 * Instagram y TikTok no tienen una dirección para compartir un enlace (como wa.me en WhatsApp).
 * Se copia el mensaje y se abre su bandeja de mensajes directos: en el móvil la dirección la recoge
 * la app instalada, donde se elige el contacto y se pega.
 */
export const DM_INBOX_LINK = {
  Instagram: 'https://www.instagram.com/direct/new/',
  TikTok: 'https://www.tiktok.com/messages',
} as const;

export type DmNetwork = keyof typeof DM_INBOX_LINK;

const MOBILE = /Android|iPhone|iPad|iPod/i;

export function isMobileDevice(userAgent: string): boolean {
  return MOBILE.test(userAgent);
}
