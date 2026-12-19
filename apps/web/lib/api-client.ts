'use client';
import { sessionAuthToken } from '@/features/users/lib/mock-auth-token';
import { createApi } from '@dorsal/api-client';
import { useSession } from 'next-auth/react';
import { useMemo } from 'react';

const LOOPBACK = new Set(['localhost', '127.0.0.1', '[::1]']);

/**
 * El back de desarrollo vive en localhost:8000, que solo existe en el ordenador. Si la web se abre desde
 * otro origen (el móvil por un túnel, otra máquina de la red) el navegador no puede llegar a esa dirección,
 * así que pasa por el proxy `/backend-api` de Next. Con un back real (URL no loopback) no cambia nada.
 */
export function resolveBrowserBaseUrl(
  configured: string,
  location?: Pick<Location, 'hostname' | 'origin'>,
) {
  if (!location || LOOPBACK.has(location.hostname)) return configured;
  try {
    if (!LOOPBACK.has(new URL(configured).hostname)) return configured;
  } catch {
    return configured;
  }
  return `${location.origin}/backend-api`;
}

export function useApi() {
  const { data } = useSession();
  const user = data?.user;
  return useMemo(
    () =>
      createApi({
        baseUrl: resolveBrowserBaseUrl(
          process.env.NEXT_PUBLIC_BACKEND_API_URL as string,
          typeof window === 'undefined' ? undefined : window.location,
        ),
        getUserId: () => user?.id ?? null,
        getAuthToken: () => sessionAuthToken(user, process.env.NEXT_PUBLIC_REAL_API_MODULES),
        realModules: process.env.NEXT_PUBLIC_REAL_API_MODULES,
      }),
    [user],
  );
}
