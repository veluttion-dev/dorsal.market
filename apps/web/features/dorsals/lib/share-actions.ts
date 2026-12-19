/**
 * Apps a las que se salta cuando no se puede compartir un archivo desde el navegador.
 * Abren la app, no la composición: ni Instagram ni TikTok aceptan una imagen por enlace.
 */
export const STORY_APP_LINK = {
  Instagram: 'instagram://story-camera',
  TikTok: 'tiktok://',
} as const;

export type StoryNetwork = keyof typeof STORY_APP_LINK;

const MOBILE = /Android|iPhone|iPad|iPod/i;

export function isMobileDevice(userAgent: string): boolean {
  return MOBILE.test(userAgent);
}

/** Ruta de la imagen vertical (1080×1920) que se comparte en historias. */
export function storyImagePath(dorsalId: string): string {
  return `/dorsales/${dorsalId}/historia`;
}
