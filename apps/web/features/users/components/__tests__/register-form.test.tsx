import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { RegisterForm } from '../register-form.client';

const mocks = vi.hoisted(() => ({
  register: vi.fn(),
  signIn: vi.fn(),
  push: vi.fn(),
  postAccount: vi.fn(),
}));

vi.mock('@/lib/api-client', () => ({
  useApi: () => ({ users: { register: mocks.register } }),
}));

vi.mock('next-auth/react', () => ({
  signIn: mocks.signIn,
}));

vi.mock('next/navigation', () => ({
  useSearchParams: () => new URLSearchParams('callbackUrl=/perfil/completar'),
  useRouter: () => ({ push: mocks.push, refresh: vi.fn() }),
}));

vi.mock('@/features/users/lib/account-api', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/features/users/lib/account-api')>()),
  postAccount: mocks.postAccount,
}));

describe('RegisterForm', () => {
  beforeEach(() => {
    mocks.register.mockReset();
    mocks.signIn.mockReset();
    mocks.postAccount.mockReset();
    mocks.push.mockReset();
  });

  it('asks for the password twice and blocks a mismatch', async () => {
    const user = userEvent.setup();

    render(<RegisterForm cognitoEnabled mockEnabled={false} />);
    await user.type(screen.getByLabelText(/^email$/i), 'ana@example.com');
    await user.type(screen.getByLabelText(/^password$/i), 'Secreta1!');
    await user.type(screen.getByLabelText(/repite la contraseña/i), 'Otra1234!');
    await user.click(screen.getByRole('button', { name: /crear cuenta/i }));

    expect(await screen.findByText(/no coinciden/i)).toBeInTheDocument();
    expect(mocks.postAccount).not.toHaveBeenCalled();
  });

  it('registers, asks for the code, confirms and signs in', async () => {
    mocks.postAccount.mockResolvedValue(undefined);
    mocks.signIn.mockResolvedValueOnce({ error: null });
    const user = userEvent.setup();

    render(<RegisterForm cognitoEnabled mockEnabled={false} />);
    await user.type(screen.getByLabelText(/^email$/i), 'ana@example.com');
    await user.type(screen.getByLabelText(/^password$/i), 'Secreta1!');
    await user.type(screen.getByLabelText(/repite la contraseña/i), 'Secreta1!');
    await user.click(screen.getByRole('button', { name: /crear cuenta/i }));

    await user.type(await screen.findByLabelText(/código de verificación/i), '123456');
    await user.click(screen.getByRole('button', { name: /confirmar cuenta/i }));

    await waitFor(() =>
      expect(mocks.postAccount).toHaveBeenCalledWith('confirm', {
        email: 'ana@example.com',
        code: '123456',
      }),
    );
    await waitFor(() => expect(mocks.push).toHaveBeenCalledWith('/perfil/completar'));
  });

  it('tells the user when the code is resent', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    mocks.postAccount.mockResolvedValue(undefined);
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });

    render(<RegisterForm cognitoEnabled mockEnabled={false} />);
    await user.type(screen.getByLabelText(/^email$/i), 'ana@example.com');
    await user.type(screen.getByLabelText(/^password$/i), 'Secreta1!');
    await user.type(screen.getByLabelText(/repite la contraseña/i), 'Secreta1!');
    await user.click(screen.getByRole('button', { name: /crear cuenta/i }));
    await screen.findByLabelText(/código de verificación/i);

    for (let i = 0; i < 31; i++) {
      await act(async () => {
        vi.advanceTimersByTime(1000);
      });
    }
    await user.click(await screen.findByRole('button', { name: /^reenviar código$/i }));

    expect(await screen.findByText(/código reenviado a ana@example.com/i)).toBeInTheDocument();
    vi.useRealTimers();
  });

  it('registers a local mocked user and signs in with the dev handoff id', async () => {
    mocks.register.mockResolvedValueOnce({
      id: '11111111-1111-4111-8111-111111111111',
      email: 'ana@example.com',
      name: 'Ana Garcia',
      image: null,
    });
    mocks.signIn.mockResolvedValueOnce(undefined);
    const user = userEvent.setup();

    render(<RegisterForm cognitoEnabled={false} mockEnabled />);
    await user.type(screen.getByLabelText(/nombre completo/i), 'Ana Garcia');
    await user.type(screen.getByLabelText(/email/i), 'ana@example.com');
    await user.type(screen.getByLabelText('Documento de identidad'), '12345678Z');
    await user.selectOptions(screen.getByLabelText(/género/i), 'female');
    await user.type(screen.getByLabelText(/fecha de nacimiento/i), '1990-01-02');
    await user.type(screen.getByLabelText(/password/i), 'password123');
    await user.click(screen.getByRole('button', { name: /crear cuenta demo/i }));

    await waitFor(() =>
      expect(mocks.register).toHaveBeenCalledWith({
        full_name: 'Ana Garcia',
        email: 'ana@example.com',
        dni: '12345678Z',
        gender: 'female',
        birth_date: '1990-01-02',
        password: 'password123',
      }),
    );
    expect(mocks.signIn).toHaveBeenCalledWith('credentials', {
      email: 'ana@example.com',
      password: 'password123',
      dev_user_id: '11111111-1111-4111-8111-111111111111',
      dev_name: 'Ana Garcia',
      callbackUrl: '/perfil/completar',
    });
  });
});
