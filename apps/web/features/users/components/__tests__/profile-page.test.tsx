import { UnauthorizedError } from '@dorsal/api-client';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ProfilePage } from '../profile-page.client';

const mocks = vi.hoisted(() => ({
  signOut: vi.fn(),
  profile: undefined as unknown,
  profileError: null as unknown,
  waitingForSession: false,
}));

vi.mock('@/features/users/hooks/use-me', () => ({
  useMe: () => ({
    data: mocks.profile,
    // Con la consulta desactivada (sesión sin cargar) TanStack no está «cargando» pero sí «pendiente».
    isLoading: false,
    isPending: mocks.waitingForSession || (!mocks.profile && !mocks.profileError),
    isError: Boolean(mocks.profileError),
    error: mocks.profileError,
  }),
}));

vi.mock('@/features/users/hooks/use-patch-profile', () => ({
  usePatchProfile: () => ({ mutateAsync: vi.fn() }),
}));

vi.mock('@/features/users/components/profile-form.client', () => ({
  ProfileForm: () => <div>Profile form</div>,
}));

// La foto de perfil tiene su propia consulta y mutación.
vi.mock('@/features/users/components/avatar-section.client', () => ({
  AvatarSection: () => null,
}));

vi.mock('next-auth/react', () => ({
  signOut: mocks.signOut,
}));

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
}));

vi.mock('sonner', () => ({
  toast: { success: vi.fn() },
}));

describe('ProfilePage', () => {
  beforeEach(() => {
    mocks.signOut.mockReset();
    mocks.profile = undefined;
    mocks.profileError = null;
    mocks.waitingForSession = false;
  });

  it('asks the user to sign in again when the backend rejects the stored session', async () => {
    mocks.profileError = new UnauthorizedError();
    const user = userEvent.setup();

    render(<ProfilePage />);

    expect(screen.getByText(/tu sesión ha caducado/i)).toBeVisible();
    await user.click(screen.getByRole('button', { name: /volver a iniciar sesión/i }));

    await waitFor(() =>
      expect(mocks.signOut).toHaveBeenCalledWith({ callbackUrl: '/login?callbackUrl=%2Fperfil' }),
    );
  });

  it('shows a loading state, never the load error, while the session is still loading', () => {
    mocks.waitingForSession = true;

    render(<ProfilePage />);

    expect(screen.getByText('Cargando perfil...')).toBeVisible();
    expect(
      screen.queryByText(/no se ha podido cargar|no se pudo cargar|error al cargar/i),
    ).toBeNull();
  });

  it('shows only the profile form: payouts, history and disputes live in their own sections', () => {
    mocks.profile = {
      id: '11111111-1111-4111-8111-111111111111',
      email: 'seller@example.com',
      first_name: 'Seller',
      last_name: 'Demo',
      profile_complete: true,
    };

    render(<ProfilePage />);

    expect(screen.getByText('Profile form')).toBeVisible();
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: /historial y seguimientos/i })).toBeNull();
  });

  it('puts the title on the page only while completing the profile', () => {
    mocks.profile = {
      id: '11111111-1111-4111-8111-111111111111',
      email: 'seller@example.com',
      first_name: 'Seller',
      last_name: 'Demo',
      profile_complete: false,
    };

    render(<ProfilePage completeMode />);

    expect(screen.getByRole('heading', { level: 1, name: /completar perfil/i })).toBeVisible();
  });
});
