import { CognitoApiError, createCognitoApi, getCognitoConfig } from '@/lib/cognito/api';
import { NextResponse } from 'next/server';
import { z } from 'zod';

const email = z.string().trim().email().max(254);
const code = z.string().trim().min(4).max(10);
const password = z.string().min(8).max(256);

const SCHEMAS = {
  register: z.object({ email, password }),
  confirm: z.object({ email, code }),
  resend: z.object({ email }),
  forgot: z.object({ email }),
  reset: z.object({ token: z.string().min(20).max(200), password }),
} as const;

type Action = keyof typeof SCHEMAS;

function isAction(value: string): value is Action {
  return value in SCHEMAS;
}

/** `rejected`: el código con el que se cuenta que el back haya rechazado los datos. */
async function passwordReset(path: '' | '/confirm', body: object, rejected: string) {
  try {
    const response = await fetch(
      `${process.env.BACKEND_API_URL}/api/v1/auth/password-reset${path}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
        cache: 'no-store',
        signal: AbortSignal.timeout(15_000),
      },
    );
    if (response.ok) return NextResponse.json({ ok: true });
    const error =
      response.status === 429 ? 'too_many_requests' : response.status < 500 ? rejected : 'unknown';
    return NextResponse.json({ error }, { status: response.status });
  } catch {
    return NextResponse.json({ error: 'unknown' }, { status: 502 });
  }
}

export async function POST(request: Request, { params }: { params: Promise<{ action: string }> }) {
  const { action } = await params;
  if (!isAction(action)) return NextResponse.json({ error: 'not_found' }, { status: 404 });

  const raw = await request.json().catch(() => null);
  const parsed = SCHEMAS[action].safeParse(raw);
  if (!parsed.success) return NextResponse.json({ error: 'invalid_input' }, { status: 400 });

  // Recuperar contraseña lo resuelve el back, que manda un enlace de un solo uso por correo.
  if (action === 'forgot') return passwordReset('', parsed.data, 'unknown');
  if (action === 'reset') return passwordReset('/confirm', parsed.data, 'invalid_link');

  const config = getCognitoConfig();
  if (!config) return NextResponse.json({ error: 'not_configured' }, { status: 503 });
  const cognito = createCognitoApi(config);
  const data = parsed.data as Record<string, string>;
  const { email: address = '', code: otp = '', password: secret = '' } = data;

  try {
    switch (action) {
      case 'register':
        await cognito.signUp(address, secret);
        break;
      case 'confirm':
        await cognito.confirmSignUp(address, otp);
        break;
      case 'resend':
        await cognito.resendCode(address);
        break;
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    if (!(error instanceof CognitoApiError)) {
      return NextResponse.json({ error: 'unknown' }, { status: 500 });
    }
    return NextResponse.json({ error: error.code }, { status: error.status });
  }
}
