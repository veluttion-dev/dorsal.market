/**
 * Cliente mínimo de la API pública de Cognito (cognito-idp). Sin SDK ni credenciales de AWS:
 * SignUp, ConfirmSignUp, InitiateAuth... se autorizan solo con el ClientId del cliente
 * (que no tiene secreto). Solo usa `fetch`, así que vale también en el runtime edge.
 */

export type CognitoErrorCode =
  | 'email_exists'
  | 'invalid_password'
  | 'invalid_code'
  | 'expired_code'
  | 'not_confirmed'
  | 'invalid_credentials'
  | 'too_many_requests'
  | 'not_configured'
  | 'unknown';

export class CognitoApiError extends Error {
  constructor(
    readonly code: CognitoErrorCode,
    readonly status = 400,
  ) {
    super(code);
    this.name = 'CognitoApiError';
  }
}

export type CognitoConfig = { clientId: string; region: string };

export type CognitoTokens = {
  idToken: string;
  accessToken: string;
  refreshToken?: string;
  expiresIn: number;
};

const ISSUER_REGION = /^https:\/\/cognito-idp\.([a-z0-9-]+)\.amazonaws\.com\//;

export function getCognitoConfig(
  env: Record<string, string | undefined> = process.env,
): CognitoConfig | null {
  const clientId = env.AUTH_COGNITO_ID?.trim();
  const region = env.AUTH_COGNITO_ISSUER?.trim().match(ISSUER_REGION)?.[1];
  if (!clientId || !region) return null;
  return { clientId, region };
}

export function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

function mapError(type: string, message: string): CognitoApiError {
  switch (type) {
    case 'UsernameExistsException':
      return new CognitoApiError('email_exists');
    case 'InvalidPasswordException':
      return new CognitoApiError('invalid_password');
    case 'InvalidParameterException':
      return new CognitoApiError(/password/i.test(message) ? 'invalid_password' : 'unknown');
    case 'CodeMismatchException':
      return new CognitoApiError('invalid_code');
    case 'ExpiredCodeException':
      return new CognitoApiError('expired_code');
    case 'UserNotConfirmedException':
      return new CognitoApiError('not_confirmed');
    case 'NotAuthorizedException':
    case 'UserNotFoundException':
      return new CognitoApiError('invalid_credentials', 401);
    case 'LimitExceededException':
    case 'TooManyRequestsException':
    case 'TooManyFailedAttemptsException':
      return new CognitoApiError('too_many_requests', 429);
    default:
      return new CognitoApiError('unknown', 500);
  }
}

async function call<T>(
  target: string,
  payload: Record<string, unknown>,
  config: CognitoConfig,
  fetchFn: typeof fetch,
): Promise<T> {
  let response: Response;
  try {
    response = await fetchFn(`https://cognito-idp.${config.region}.amazonaws.com/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-amz-json-1.1',
        'X-Amz-Target': `AWSCognitoIdentityProviderService.${target}`,
      },
      body: JSON.stringify({ ClientId: config.clientId, ...payload }),
      cache: 'no-store',
    });
  } catch {
    throw new CognitoApiError('unknown', 502);
  }

  const body = (await response.json().catch(() => ({}))) as Record<string, unknown>;
  if (!response.ok) {
    const type =
      String(body.__type ?? '')
        .split('#')
        .pop() ?? '';
    throw mapError(type, String(body.message ?? body.Message ?? ''));
  }
  return body as T;
}

type AuthResult = {
  AuthenticationResult?: {
    IdToken: string;
    AccessToken: string;
    RefreshToken?: string;
    ExpiresIn: number;
  };
  ChallengeName?: string;
};

function toTokens(result: AuthResult): CognitoTokens {
  const auth = result.AuthenticationResult;
  // Un reto (cambio de contraseña obligatorio, MFA...) no se puede resolver desde aquí.
  if (!auth?.IdToken) throw new CognitoApiError('invalid_credentials', 401);
  return {
    idToken: auth.IdToken,
    accessToken: auth.AccessToken,
    expiresIn: auth.ExpiresIn,
    ...(auth.RefreshToken ? { refreshToken: auth.RefreshToken } : {}),
  };
}

export function createCognitoApi(config: CognitoConfig, fetchFn: typeof fetch = fetch) {
  return {
    async signUp(email: string, password: string) {
      const username = normalizeEmail(email);
      await call(
        'SignUp',
        {
          Username: username,
          Password: password,
          UserAttributes: [{ Name: 'email', Value: username }],
        },
        config,
        fetchFn,
      );
    },
    async confirmSignUp(email: string, code: string) {
      await call(
        'ConfirmSignUp',
        { Username: normalizeEmail(email), ConfirmationCode: code.trim() },
        config,
        fetchFn,
      );
    },
    async resendCode(email: string) {
      await call('ResendConfirmationCode', { Username: normalizeEmail(email) }, config, fetchFn);
    },
    async signIn(email: string, password: string) {
      const result = await call<AuthResult>(
        'InitiateAuth',
        {
          AuthFlow: 'USER_PASSWORD_AUTH',
          AuthParameters: { USERNAME: normalizeEmail(email), PASSWORD: password },
        },
        config,
        fetchFn,
      );
      return toTokens(result);
    },
    async refresh(refreshToken: string) {
      const result = await call<AuthResult>(
        'InitiateAuth',
        { AuthFlow: 'REFRESH_TOKEN_AUTH', AuthParameters: { REFRESH_TOKEN: refreshToken } },
        config,
        fetchFn,
      );
      return toTokens(result);
    },
    async forgotPassword(email: string) {
      await call('ForgotPassword', { Username: normalizeEmail(email) }, config, fetchFn);
    },
    async confirmForgotPassword(email: string, code: string, newPassword: string) {
      await call(
        'ConfirmForgotPassword',
        { Username: normalizeEmail(email), ConfirmationCode: code.trim(), Password: newPassword },
        config,
        fetchFn,
      );
    },
  };
}

/** Claims del JWT sin verificar la firma: solo para pintar nombre/correo tras un login ya hecho. */
export function decodeJwtClaims(token: string): Record<string, unknown> {
  try {
    const part = token.split('.')[1] ?? '';
    const base64 = part.replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');
    const bytes = Uint8Array.from(atob(padded), (c) => c.charCodeAt(0));
    return JSON.parse(new TextDecoder().decode(bytes)) as Record<string, unknown>;
  } catch {
    return {};
  }
}
