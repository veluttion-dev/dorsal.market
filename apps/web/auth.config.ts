import type { NextAuthConfig } from 'next-auth';
import type { JWT } from 'next-auth/jwt';
import { createCognitoApi, getCognitoConfig } from './lib/cognito/api';

const TOKEN_REFRESH_WINDOW_SECONDS = 60;

type AccountAuthToken = {
  id_token?: string | null;
  access_token?: string | null;
  refresh_token?: string | null;
  expires_at?: number | null;
  expires_in?: number | null;
};

type RefreshOptions = {
  clientId: string;
  issuer: string;
  clientSecret?: string;
  nowSeconds?: number;
  fetchFn?: typeof fetch;
};

export function selectAccountAuthToken(account: AccountAuthToken | null | undefined) {
  return account?.id_token ?? account?.access_token ?? null;
}

export function getAccountTokenExpiresAt(
  account: AccountAuthToken | null | undefined,
  nowSeconds = Math.floor(Date.now() / 1000),
) {
  return account?.expires_at ?? (account?.expires_in ? nowSeconds + account.expires_in : null);
}

export function isAuthTokenExpired(
  expiresAt: number | null | undefined,
  nowSeconds = Math.floor(Date.now() / 1000),
) {
  if (!expiresAt) return false;
  return nowSeconds >= expiresAt - TOKEN_REFRESH_WINDOW_SECONDS;
}

function optionalEnv(value: string | undefined) {
  return value?.trim() ? value : undefined;
}

function buildClientAuthorization(clientId: string, clientSecret: string) {
  return `Basic ${btoa(`${clientId}:${clientSecret}`)}`;
}

export async function refreshCognitoAuthToken(token: JWT, options: RefreshOptions): Promise<JWT> {
  if (!token.refreshToken) return token;

  const fetchFn = options.fetchFn ?? fetch;
  const nowSeconds = options.nowSeconds ?? Math.floor(Date.now() / 1000);
  const body = new URLSearchParams({
    grant_type: 'refresh_token',
    client_id: options.clientId,
    refresh_token: token.refreshToken,
  });
  const headers = new Headers({ 'Content-Type': 'application/x-www-form-urlencoded' });
  if (options.clientSecret) {
    headers.set('Authorization', buildClientAuthorization(options.clientId, options.clientSecret));
  }

  const response = await fetchFn(`${options.issuer}/oauth2/token`, {
    method: 'POST',
    headers,
    body,
  });

  if (!response.ok) {
    return { ...token, authTokenError: 'RefreshAccessTokenError' };
  }

  const refreshed = (await response.json()) as AccountAuthToken;
  const authToken = selectAccountAuthToken(refreshed);
  if (!authToken) {
    return { ...token, authTokenError: 'RefreshAccessTokenError' };
  }

  const { authTokenError: _authTokenError, ...validToken } = token;

  return {
    ...validToken,
    authToken,
    authTokenExpiresAt: getAccountTokenExpiresAt(refreshed, nowSeconds),
    refreshToken: refreshed.refresh_token ?? token.refreshToken,
  };
}

/** Grupo de Cognito que el back exige en `/api/v1/admin/*` (`ADMIN_GROUP` del back). */
export const ADMIN_GROUP = 'admin';

function decodeBase64Url(value: string) {
  const base64 = value.replace(/-/g, '+').replace(/_/g, '/');
  const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');
  const bytes = Uint8Array.from(atob(padded), (char) => char.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

/**
 * Grupos `cognito:groups` de un JWT de Cognito, sin verificar la firma: solo sirven para
 * pintar la UI (el back valida el token y exige el grupo). Un token que no sea JWT
 * (p. ej. los `mock:` de desarrollo) no tiene grupos.
 */
export function readCognitoGroups(token: string | null | undefined): string[] {
  const payload = token?.split('.')[1];
  if (!payload) return [];
  try {
    const claims = JSON.parse(decodeBase64Url(payload)) as Record<string, unknown>;
    const groups = claims['cognito:groups'];
    if (!Array.isArray(groups)) return [];
    return groups.filter((group): group is string => typeof group === 'string');
  } catch {
    return [];
  }
}

export function hasAdminGroup(...tokens: (string | null | undefined)[]) {
  return tokens.some((token) => readCognitoGroups(token).includes(ADMIN_GROUP));
}

export function isAdminPath(pathname: string) {
  return pathname === '/admin' || pathname.startsWith('/admin/');
}

// Lo único de la web que ve un administrador; los ficheros (con extensión) siguen sirviéndose.
export function isAdminAllowedPath(pathname: string) {
  return (
    isAdminPath(pathname) ||
    pathname === '/login' ||
    pathname.startsWith('/api/') ||
    /\.[a-z0-9]+$/i.test(pathname)
  );
}

export function isProtectedPath(pathname: string) {
  return (
    pathname.startsWith('/vender') ||
    pathname.startsWith('/perfil') ||
    pathname.startsWith('/compra') ||
    isAdminPath(pathname)
  );
}

export const authConfig = {
  pages: { signIn: '/login' },
  callbacks: {
    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = !!auth?.user;
      const isProtected = isProtectedPath(nextUrl.pathname);
      if (isProtected && !isLoggedIn) return false;
      // Sin el grupo admin, `/admin` no existe para el usuario: vuelve a la portada.
      if (isAdminPath(nextUrl.pathname) && !auth?.user?.isAdmin) {
        return Response.redirect(new URL('/', nextUrl));
      }
      // La cuenta de administrador solo gestiona disputas: el resto de la web le lleva al panel.
      if (auth?.user?.isAdmin && !isAdminAllowedPath(nextUrl.pathname)) {
        return Response.redirect(new URL('/admin', nextUrl));
      }
      return true;
    },
    async jwt({ token, user, account }) {
      if (user) {
        const userId = (user as { id?: string }).id;
        if (userId) token.userId = userId;
        const authToken = (user as { token?: string }).token;
        if (authToken) token.authToken = authToken;
        const nativeRefresh = (user as { refreshToken?: string }).refreshToken;
        if (nativeRefresh) {
          token.refreshToken = nativeRefresh;
          token.authSource = 'native';
          const expiresAt = (user as { tokenExpiresAt?: number }).tokenExpiresAt;
          if (expiresAt) token.authTokenExpiresAt = expiresAt;
        }
      }
      const accountToken = selectAccountAuthToken(account);
      if (accountToken) {
        token.authToken = accountToken;
        token.authTokenExpiresAt = getAccountTokenExpiresAt(account);
        if (account?.refresh_token) token.refreshToken = account.refresh_token;
      }
      // Cognito pone `cognito:groups` en el id token y en el access token. Se recalcula al
      // entrar, al refrescar y en sesiones anteriores a este campo.
      if (user || account || token.isAdmin === undefined) {
        token.isAdmin = hasAdminGroup(account?.id_token, account?.access_token, token.authToken);
      }
      if (
        !account &&
        token.authSource === 'native' &&
        token.authToken &&
        token.refreshToken &&
        isAuthTokenExpired(token.authTokenExpiresAt)
      ) {
        const config = getCognitoConfig();
        if (!config) return { ...token, authTokenError: 'RefreshAccessTokenError' };
        try {
          const tokens = await createCognitoApi(config).refresh(token.refreshToken);
          const { authTokenError: _authTokenError, ...validToken } = token;
          return {
            ...validToken,
            authToken: tokens.idToken,
            authTokenExpiresAt: Math.floor(Date.now() / 1000) + tokens.expiresIn,
            isAdmin: hasAdminGroup(tokens.idToken),
          };
        } catch {
          return { ...token, authTokenError: 'RefreshAccessTokenError' };
        }
      }
      const clientId = optionalEnv(process.env.AUTH_COGNITO_ID);
      const issuer = optionalEnv(process.env.AUTH_COGNITO_ISSUER);
      if (
        !account &&
        clientId &&
        issuer &&
        token.authToken &&
        token.refreshToken &&
        isAuthTokenExpired(token.authTokenExpiresAt)
      ) {
        const refreshOptions: RefreshOptions = {
          clientId,
          issuer,
        };
        const clientSecret = optionalEnv(process.env.AUTH_COGNITO_CLIENT_SECRET);
        if (clientSecret) refreshOptions.clientSecret = clientSecret;
        const refreshed = await refreshCognitoAuthToken(token, refreshOptions);
        if (refreshed.authToken !== token.authToken) {
          refreshed.isAdmin = hasAdminGroup(refreshed.authToken);
        }
        return refreshed;
      }
      return token;
    },
    session({ session, token }) {
      const userId = token.userId ?? token.sub;
      if (userId) session.user.id = userId as string;
      if (token.authToken && !token.authTokenError) {
        session.user.token = token.authToken as string;
      }
      session.user.isAdmin = token.isAdmin === true;
      return session;
    },
  },
  providers: [],
} satisfies NextAuthConfig;
