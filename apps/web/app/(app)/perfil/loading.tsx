/** Mientras llega la sección, el submenú del perfil se queda y solo se atenúa el contenido. */
export default function Loading() {
  return <div aria-busy="true" className="h-64 animate-pulse rounded-lg bg-bg-elevated" />;
}
