import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { SocialLogin } from '../social-login.client';

const mocks = vi.hoisted(() => ({ signIn: vi.fn() }));
vi.mock('next-auth/react', () => ({ signIn: mocks.signIn }));

describe('SocialLogin', () => {
  const renderIt = () => render(<SocialLogin callbackUrl="/perfil" />);
  beforeEach(() => mocks.signIn.mockReset());

  it('goes straight to Google through Cognito', async () => {
    mocks.signIn.mockResolvedValue(undefined);
    renderIt();
    await userEvent.setup().click(screen.getByRole('button', { name: /continuar con google/i }));

    expect(mocks.signIn).toHaveBeenCalledWith(
      'cognito',
      { callbackUrl: '/perfil', redirectTo: '/perfil' },
      expect.objectContaining({ identity_provider: 'Google' }),
    );
  });
});
