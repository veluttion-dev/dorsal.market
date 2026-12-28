import type { CognitoErrorCode } from '@/lib/cognito/api';

export type AccountAction = 'register' | 'confirm' | 'resend' | 'forgot' | 'reset';

export class AccountError extends Error {
  constructor(readonly code: CognitoErrorCode | 'invalid_input' | 'invalid_link') {
    super(code);
    this.name = 'AccountError';
  }
}

/** Llama a /api/account/* (registro, código, reenvío, recuperar contraseña). */
export async function postAccount(action: AccountAction, body: Record<string, string>) {
  let response: Response;
  try {
    response = await fetch(`/api/account/${action}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
  } catch {
    throw new AccountError('unknown');
  }
  if (response.ok) return;
  const data = (await response.json().catch(() => ({}))) as { error?: string };
  throw new AccountError((data.error as AccountError['code']) ?? 'unknown');
}

/** Clave de traducción (namespace `auth`) para un código de error. */
export function accountErrorKey(code: string) {
  switch (code) {
    case 'email_exists':
      return 'error_email_exists';
    case 'invalid_link':
      return 'error_invalid_link';
    case 'invalid_code':
      return 'error_invalid_code';
    case 'expired_code':
      return 'error_expired_code';
    case 'invalid_credentials':
      return 'error_invalid_credentials';
    case 'too_many_requests':
      return 'error_too_many';
    case 'invalid_password':
      return 'password_hint';
    default:
      return 'error_unknown';
  }
}
