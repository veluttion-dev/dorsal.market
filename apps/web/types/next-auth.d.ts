import type { DefaultSession } from 'next-auth';

declare module 'next-auth' {
  interface Session {
    /** `isAdmin` solo pinta la UI: el back exige el grupo `admin` de Cognito. */
    user: { id: string; token?: string; isAdmin?: boolean } & DefaultSession['user'];
  }
  interface User {
    id: string;
    token?: string;
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    userId?: string;
    authToken?: string;
    authTokenExpiresAt?: number | null;
    refreshToken?: string;
    authTokenError?: 'RefreshAccessTokenError' | undefined;
    isAdmin?: boolean;
  }
}
