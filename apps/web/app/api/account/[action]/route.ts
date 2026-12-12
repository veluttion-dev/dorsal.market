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
  reset: z.object({ email, code, password }),
} as const;

type Action = keyof typeof SCHEMAS;

function isAction(value: string): value is Action {
  return value in SCHEMAS;
}

export async function POST(request: Request, { params }: { params: Promise<{ action: string }> }) {
  const { action } = await params;
  if (!isAction(action)) return NextResponse.json({ error: 'not_found' }, { status: 404 });

  const config = getCognitoConfig();
  if (!config) return NextResponse.json({ error: 'not_configured' }, { status: 503 });

  const raw = await request.json().catch(() => null);
  const parsed = SCHEMAS[action].safeParse(raw);
  if (!parsed.success) return NextResponse.json({ error: 'invalid_input' }, { status: 400 });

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
      case 'forgot':
        await cognito.forgotPassword(address);
        break;
      case 'reset':
        await cognito.confirmForgotPassword(address, otp, secret);
        break;
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    if (!(error instanceof CognitoApiError)) {
      return NextResponse.json({ error: 'unknown' }, { status: 500 });
    }
    // Recuperar contraseña no debe revelar si el correo existe.
    if (action === 'forgot' && error.code === 'invalid_credentials') {
      return NextResponse.json({ ok: true });
    }
    return NextResponse.json({ error: error.code }, { status: error.status });
  }
}
