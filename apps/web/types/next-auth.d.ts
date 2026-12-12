import type { DefaultSession } from 'next-auth';

declare module 'next-auth' {
  interface Session {
    /** `isAdmin` solo pinta la UI: el back exige el grupo `admin` de Cognito. */
    user: { id: string; token?: string; isAdmin?: boolean } & DefaultSession['user'];
  }
  interface User {
    id: string;
    token?: string;
    /** Login propio (USER_PASSWORD_AUTH): refresh token y caducidad del id token. */
    refreshToken?: string;
    tokenExpiresAt?: number;
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    userId?: string;
    authToken?: string;
    authTokenExpiresAt?: number | null;
    refreshToken?: string;
    /** 'native' = sesión creada con el login propio; se refresca con la API de Cognito. */
    authSource?: 'native';
    authTokenError?: 'RefreshAccessTokenError' | undefined;
    isAdmin?: boolean;
  }
}
