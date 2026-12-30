import { resolveBrowserBaseUrl } from '@/lib/api-client';
import { type UsageEventName, createHttp } from '@dorsal/api-client';

/**
 * Cuenta un paso de la compra o la publicación. Anónimo (sin usuario ni cookies) y sin importancia
 * para quien navega: si falla, no pasa nada.
 */
export function trackEvent(event: UsageEventName) {
  const configured = process.env.NEXT_PUBLIC_BACKEND_API_URL;
  if (!configured || typeof window === 'undefined') return;
  const baseUrl = resolveBrowserBaseUrl(configured, window.location);
  createHttp({ baseUrl })
    .post('api/v1/events', { body: { event }, auth: false })
    .catch(() => {});
}
