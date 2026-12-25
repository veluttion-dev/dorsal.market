import 'server-only';
import { getServerApi } from '@/lib/api';
import { NotFoundError } from '@dorsal/api-client';
import { z } from 'zod';

export async function getDorsalDetail(id: string) {
  // El back contesta 422 a un id mal formado: para quien visita la URL, ese dorsal no existe.
  if (!z.string().uuid().safeParse(id).success) return null;
  const api = await getServerApi();
  try {
    return await api.dorsals.getById(id);
  } catch (e) {
    if (e instanceof NotFoundError) return null;
    throw e;
  }
}
