'use client';

import * as Sentry from '@sentry/nextjs';
import { useEffect } from 'react';

/** Último recurso: falla el layout raíz, así que no hay traducciones ni estilos globales. */
export default function RootError({ error, reset }: { error: Error; reset: () => void }) {
  useEffect(() => {
    Sentry.captureException(error);
  }, [error]);

  return (
    <html lang="es">
      <body>
        <h1>Algo ha fallado</h1>
        <button type="button" onClick={reset}>
          Reintentar
        </button>
      </body>
    </html>
  );
}
