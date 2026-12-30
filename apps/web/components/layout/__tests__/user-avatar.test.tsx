import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { UserAvatar, UserMenu, userInitials, userMenuLinks } from '../user-avatar';

const mocks = vi.hoisted(() => ({
  signOut: vi.fn(),
}));

vi.mock('next-auth/react', () => ({
  signOut: mocks.signOut,
}));

vi.mock('@/features/users/hooks/use-me', () => ({
  useMe: () => ({ data: undefined }),
}));

describe('userInitials', () => {
  it.each([
    [{ name: 'Lucía Martín' }, 'LM'],
    [{ name: 'María José García López' }, 'ML'],
    [{ name: 'ana' }, 'AN'],
    [{ name: '  Javier  ' }, 'JA'],
    [{ name: 'Ñandú Ortega' }, 'ÑO'],
    [{ name: null, email: 'lucia.martin@example.com' }, 'LM'],
    [{ name: '', email: 'runner_demo@dorsal.market' }, 'RD'],
    [{ email: 'carlos-ruiz@example.com' }, 'CR'],
    [{ email: 'x@example.com' }, 'X'],
    [{ name: null, email: null }, '?'],
    [{}, '?'],
  ])('derives %j → %s', (user, expected) => {
    expect(userInitials(user)).toBe(expected);
  });

  it('handles a missing user', () => {
    expect(userInitials(null)).toBe('?');
    expect(userInitials(undefined)).toBe('?');
  });
});

describe('UserAvatar', () => {
  it('renders initials in a decorative circle', () => {
    const { container } = render(<UserAvatar user={{ name: 'Lucía Martín' }} />);

    const avatar = container.firstElementChild;
    expect(avatar).toHaveTextContent('LM');
    expect(avatar).toHaveAttribute('aria-hidden', 'true');
    expect(avatar).toHaveClass('rounded-full');
    expect(container.querySelector('img')).toBeNull();
  });

  it('renders the photo instead of the initials when there is an image', () => {
    const { container } = render(
      <UserAvatar
        user={{ name: 'Lucía Martín', image: 'https://cdn.example.com/lucia.jpg' }}
        className="h-12 w-12"
      />,
    );

    const img = container.querySelector('img');
    expect(img).toHaveAttribute('src', 'https://cdn.example.com/lucia.jpg');
    expect(img).toHaveAttribute('alt', '');
    expect(container.firstElementChild).not.toHaveTextContent('LM');
    expect(container.firstElementChild).toHaveClass('h-12', 'w-12');
  });
});

describe('userMenuLinks', () => {
  it('lists profile, listings, wallet, purchases and disputes', () => {
    expect(userMenuLinks(false)).toEqual([
      { href: '/perfil', labelKey: 'profile' },
      { href: '/perfil/anuncios', labelKey: 'listings' },
      { href: '/perfil/cartera', labelKey: 'wallet' },
      { href: '/perfil/historial', labelKey: 'purchases' },
      { href: '/perfil/disputas', labelKey: 'disputes' },
    ]);
    expect(userMenuLinks(undefined)).toHaveLength(5);
  });

  it('adds Admin for admins', () => {
    expect(userMenuLinks(true).at(-1)).toEqual({ href: '/admin', labelKey: 'admin' });
  });
});

describe('UserMenu', () => {
  beforeEach(() => {
    mocks.signOut.mockReset();
  });

  async function openMenu(user: Parameters<typeof UserMenu>[0]['user']) {
    const actor = userEvent.setup();
    render(<UserMenu user={user} />);
    await actor.click(screen.getByRole('button', { name: /Menú de usuario/ }));
    await screen.findByRole('menu');
    return actor;
  }

  it('names the trigger after the user', () => {
    render(<UserMenu user={{ name: 'Lucía Martín', email: 'lucia@example.com' }} />);

    expect(screen.getByRole('button', { name: 'Menú de usuario: Lucía Martín' })).toHaveTextContent(
      'LM',
    );
  });

  it('falls back to the email for the trigger name', () => {
    render(<UserMenu user={{ email: 'lucia@example.com' }} />);

    expect(
      screen.getByRole('button', { name: 'Menú de usuario: lucia@example.com' }),
    ).toBeVisible();
  });

  it('shows profile, purchases, disputes and sign out without Admin', async () => {
    await openMenu({ name: 'Lucía Martín' });

    expect(screen.getByRole('menuitem', { name: 'Perfil' })).toHaveAttribute('href', '/perfil');
    expect(screen.getByRole('menuitem', { name: 'Mis compras' })).toHaveAttribute(
      'href',
      '/perfil/historial',
    );
    expect(screen.getByRole('menuitem', { name: 'Mis disputas' })).toHaveAttribute(
      'href',
      '/perfil/disputas',
    );
    expect(screen.queryByRole('menuitem', { name: 'Admin' })).not.toBeInTheDocument();
    expect(screen.getByRole('menuitem', { name: 'Salir' })).toBeVisible();
  });

  it('shows Admin for admins', async () => {
    await openMenu({ name: 'Admin Dorsal', isAdmin: true });

    expect(screen.getByRole('menuitem', { name: 'Admin' })).toHaveAttribute('href', '/admin');
  });

  it('signs out through the local Cognito logout bridge', async () => {
    mocks.signOut.mockResolvedValueOnce(undefined);
    const actor = await openMenu({ name: 'Lucía Martín' });

    await actor.click(screen.getByRole('menuitem', { name: 'Salir' }));

    await waitFor(() =>
      expect(mocks.signOut).toHaveBeenCalledWith({
        callbackUrl: '/api/auth/cognito/logout?returnTo=%2F',
      }),
    );
  });
});
