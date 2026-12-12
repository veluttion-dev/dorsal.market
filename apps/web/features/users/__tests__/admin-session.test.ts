import {
  ADMIN_GROUP,
  authConfig,
  hasAdminGroup,
  isAdminPath,
  isProtectedPath,
  readCognitoGroups,
} from '@/auth.config';
import { afterEach, describe, expect, it } from 'vitest';

function base64Url(value: string) {
  return Buffer.from(value, 'utf8')
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

/** JWT con la forma de un id token de Cognito (firma ficticia: el front no la verifica). */
function cognitoJwt(claims: Record<string, unknown>) {
  const header = base64Url(JSON.stringify({ alg: 'RS256', kid: 'test' }));
  const payload = base64Url(
    JSON.stringify({
      sub: '0a1b2c3d-4e5f-4061-8a2b-3c4d5e6f7a8b',
      iss: 'https://cognito-idp.eu-west-1.amazonaws.com/eu-west-1_lwL5qYgyF',
      token_use: 'id',
      email: 'lucía.admin@dorsal.market',
      ...claims,
    }),
  );
  return `${header}.${payload}.firma`;
}

const ADMIN_TOKEN = cognitoJwt({ 'cognito:groups': ['admin'] });
const SELLER_TOKEN = cognitoJwt({ 'cognito:groups': ['sellers'] });
const NO_GROUPS_TOKEN = cognitoJwt({});

describe('readCognitoGroups', () => {
  it('reads the cognito:groups claim', () => {
    expect(readCognitoGroups(cognitoJwt({ 'cognito:groups': ['admin', 'sellers'] }))).toEqual([
      'admin',
      'sellers',
    ]);
  });

  it('decodes base64url payloads with non ASCII characters', () => {
    const token = cognitoJwt({ name: 'Lucía Ñúñez ~~~???', 'cognito:groups': ['admin'] });

    expect(token.split('.')[1]).toMatch(/[-_]/);
    expect(readCognitoGroups(token)).toEqual(['admin']);
  });

  it.each([
    ['null', null],
    ['undefined', undefined],
    ['empty', ''],
    ['a development mock token', 'mock:550e8400-e29b-41d4-a716-446655440001:demo%40x:Demo'],
    ['a token with a non JSON payload', 'a.bm9wZQ.c'],
    ['a token without groups', NO_GROUPS_TOKEN],
    ['groups that are not an array', cognitoJwt({ 'cognito:groups': 'admin' })],
  ])('returns no groups for %s', (_label, token) => {
    expect(readCognitoGroups(token)).toEqual([]);
  });

  it('ignores non string group values', () => {
    expect(readCognitoGroups(cognitoJwt({ 'cognito:groups': ['admin', 7, null] }))).toEqual([
      'admin',
    ]);
  });
});

describe('hasAdminGroup', () => {
  it('uses the backend admin group name', () => {
    expect(ADMIN_GROUP).toBe('admin');
  });

  it('is true when any token carries the admin group', () => {
    expect(hasAdminGroup(ADMIN_TOKEN)).toBe(true);
    expect(hasAdminGroup(null, SELLER_TOKEN, ADMIN_TOKEN)).toBe(true);
  });

  it('is false without the exact admin group', () => {
    expect(hasAdminGroup(SELLER_TOKEN, NO_GROUPS_TOKEN)).toBe(false);
    expect(hasAdminGroup(cognitoJwt({ 'cognito:groups': ['Admin', 'admins'] }))).toBe(false);
    expect(hasAdminGroup()).toBe(false);
    expect(hasAdminGroup(undefined, null)).toBe(false);
  });
});

describe('isAdminPath / isProtectedPath', () => {
  it.each(['/admin', '/admin/', '/admin/disputas/99999999-9999-4999-8999-999999999999'])(
    'treats %s as an admin path',
    (path) => {
      expect(isAdminPath(path)).toBe(true);
      expect(isProtectedPath(path)).toBe(true);
    },
  );

  it.each(['/administracion', '/admins', '/perfil/admin', '/'])(
    'does not treat %s as an admin path',
    (path) => {
      expect(isAdminPath(path)).toBe(false);
    },
  );

  it('protects the new profile pages', () => {
    expect(isProtectedPath('/perfil/disputas')).toBe(true);
    expect(isProtectedPath('/compra/11111111-1111-4111-8111-111111111111/recibo')).toBe(true);
  });
});

describe('authConfig.callbacks.authorized', () => {
  const authorized = authConfig.callbacks.authorized;

  function check(pathname: string, user?: { id: string; isAdmin?: boolean }) {
    return authorized({
      auth: user ? { user, expires: '2099-01-01T00:00:00Z' } : null,
      request: { nextUrl: new URL(`http://localhost:3000${pathname}`) },
    } as never);
  }

  it('sends anonymous users on protected paths to login', () => {
    expect(check('/admin')).toBe(false);
    expect(check('/perfil/disputas')).toBe(false);
  });

  it('lets anyone browse public pages', () => {
    expect(check('/dorsales')).toBe(true);
  });

  it('redirects a signed-in user without the admin group from /admin to home', () => {
    const result = check('/admin/disputas/abc', { id: 'u1', isAdmin: false });

    expect(result).toBeInstanceOf(Response);
    expect((result as Response).status).toBe(302);
    expect((result as Response).headers.get('location')).toBe('http://localhost:3000/');
  });

  it('lets an admin into /admin', () => {
    expect(check('/admin', { id: 'u1', isAdmin: true })).toBe(true);
  });

  it('lets a non admin into the rest of the protected app', () => {
    expect(check('/perfil', { id: 'u1', isAdmin: false })).toBe(true);
  });
});

describe('authConfig jwt and session callbacks: isAdmin', () => {
  const jwt = authConfig.callbacks.jwt;
  const session = authConfig.callbacks.session;
  const originalCognitoId = process.env.AUTH_COGNITO_ID;
  const originalCognitoIssuer = process.env.AUTH_COGNITO_ISSUER;

  afterEach(() => {
    process.env.AUTH_COGNITO_ID = originalCognitoId;
    process.env.AUTH_COGNITO_ISSUER = originalCognitoIssuer;
  });

  it('marks the token as admin at sign-in from the Cognito id token', async () => {
    const token = await jwt({
      token: {},
      user: { id: 'u1' },
      account: { id_token: ADMIN_TOKEN, access_token: SELLER_TOKEN, expires_at: 9_999_999_999 },
    } as never);

    expect(token.isAdmin).toBe(true);
    expect(token.authToken).toBe(ADMIN_TOKEN);
  });

  it('also accepts the group from the access token', async () => {
    const token = await jwt({
      token: {},
      user: { id: 'u1' },
      account: { id_token: NO_GROUPS_TOKEN, access_token: ADMIN_TOKEN },
    } as never);

    expect(token.isAdmin).toBe(true);
  });

  it('marks a user without the group as not admin', async () => {
    const token = await jwt({
      token: {},
      user: { id: 'u1' },
      account: { id_token: SELLER_TOKEN },
    } as never);

    expect(token.isAdmin).toBe(false);
  });

  it('computes isAdmin for sessions created before the field existed', async () => {
    const token = await jwt({
      token: { authToken: ADMIN_TOKEN },
      user: undefined,
      account: null,
    } as never);

    expect(token.isAdmin).toBe(true);
  });

  it('keeps an existing isAdmin on later requests', async () => {
    const token = await jwt({
      token: { authToken: ADMIN_TOKEN, isAdmin: false },
      user: undefined,
      account: null,
    } as never);

    expect(token.isAdmin).toBe(false);
  });

  it('marks development credential users (mock token) as not admin', async () => {
    const token = await jwt({
      token: {},
      user: { id: 'u1', token: 'mock:u1:demo%40dorsal.market:Demo' },
      account: null,
    } as never);

    expect(token.isAdmin).toBe(false);
  });

  it('recomputes isAdmin when an expired token is refreshed', async () => {
    const originalFetch = global.fetch;
    process.env.AUTH_COGNITO_ID = 'client-123';
    process.env.AUTH_COGNITO_ISSUER = 'https://cognito-idp.eu-west-1.amazonaws.com/eu-west-1_pool';
    global.fetch = async () =>
      new Response(JSON.stringify({ id_token: SELLER_TOKEN, expires_in: 3600 }), { status: 200 });

    try {
      const token = await jwt({
        token: {
          authToken: ADMIN_TOKEN,
          authTokenExpiresAt: 100,
          refreshToken: 'refresh-token',
          isAdmin: true,
        },
        user: undefined,
        account: null,
      } as never);

      expect(token.authToken).toBe(SELLER_TOKEN);
      expect(token.isAdmin).toBe(false);
    } finally {
      global.fetch = originalFetch;
    }
  });

  it('exposes isAdmin as a boolean in the session', () => {
    const build = (isAdmin: boolean | undefined) =>
      session({
        session: { user: { id: '', email: 'a@b.c' }, expires: '2099-01-01T00:00:00Z' },
        token: { sub: 'u1', authToken: ADMIN_TOKEN, isAdmin },
      } as never) as { user: { id: string; isAdmin?: boolean; token?: string } };

    expect(build(true).user).toMatchObject({ id: 'u1', isAdmin: true, token: ADMIN_TOKEN });
    expect(build(false).user.isAdmin).toBe(false);
    expect(build(undefined).user.isAdmin).toBe(false);
  });
});
