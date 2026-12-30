/** El diálogo vive en `providers`; el menú móvil lo abre con este evento. */
export const OPEN_FEEDBACK_EVENT = 'kmbio:open-feedback';

export function openFeedback() {
  window.dispatchEvent(new Event(OPEN_FEEDBACK_EVENT));
}
