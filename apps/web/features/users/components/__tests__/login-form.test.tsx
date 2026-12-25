import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { LoginForm } from '../login-form.client';

const mocks = vi.hoisted(() => ({
  signIn: vi.fn(),
  push: vi.fn(),
}));

vi.mock('next-auth/react', () => ({
  signIn: mocks.signIn,
}));

vi.mock('next/navigation', () => ({
  useSearchParams: () => new URLSearchParams('callbackUrl=/perfil'),
  useRouter: () => ({ push: mocks.push, refresh: vi.fn() }),
}));

vi.mock('@/features/users/lib/account-api', () => ({
  postAccount: vi.fn().mockResolvedValue(undefined),
}));

describe('LoginForm', () => {
  beforeEach(() => {
    mocks.signIn.mockReset();
  });

  it('signs in with email and password and can reveal the password', async () => {
    mocks.signIn.mockResolvedValueOnce({ error: null });
    const user = userEvent.setup();

    render(<LoginForm cognitoEnabled mockEnabled={false} />);
    await user.type(screen.getByLabelText(/^email$/i), 'ana@example.com');
    const password = screen.getByLabelText(/^password$/i);
    await user.type(password, 'Secreta1!');
    expect(password).toHaveAttribute('type', 'password');
    await user.click(screen.getByRole('button', { name: /mostrar contraseña/i }));
    expect(password).toHaveAttribute('type', 'text');
    await user.click(screen.getByRole('button', { name: /^entrar$/i }));

    await waitFor(() =>
      expect(mocks.signIn).toHaveBeenCalledWith('credentials', {
        email: 'ana@example.com',
        password: 'Secreta1!',
        redirect: false,
      }),
    );
    expect(mocks.push).toHaveBeenCalledWith('/perfil');
  });

  it('shows the Google button only when the user pool has Google enabled', () => {
    const { rerender } = render(<LoginForm cognitoEnabled mockEnabled={false} />);
    expect(screen.queryByRole('button', { name: /google/i })).not.toBeInTheDocument();

    rerender(<LoginForm cognitoEnabled googleEnabled mockEnabled={false} />);
    expect(screen.getByRole('button', { name: /google/i })).toBeInTheDocument();
  });

  it('offers a local demo login only when users are mocked', async () => {
    mocks.signIn.mockResolvedValueOnce(undefined);
    const user = userEvent.setup();

    render(<LoginForm cognitoEnabled={false} mockEnabled />);
    await user.click(screen.getByRole('button', { name: /entrar como demo/i }));

    await waitFor(() =>
      expect(mocks.signIn).toHaveBeenCalledWith('credentials', {
        email: 'demo@dorsal.market',
        password: 'demo1234',
        callbackUrl: '/perfil',
        redirectTo: '/perfil',
      }),
    );
  });
});
