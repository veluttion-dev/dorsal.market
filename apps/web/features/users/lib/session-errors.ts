import { ApiError, UnauthorizedError } from '@dorsal/api-client';

export function isSessionAuthError(error: unknown) {
  return error instanceof UnauthorizedError || (error instanceof ApiError && error.status === 401);
}
