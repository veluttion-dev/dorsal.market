import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ProfileShell } from '../profile-shell.client';

const mocks = vi.hoisted(() => ({ pathname: '/perfil' }));

vi.mock('next/navigation', () => ({ usePathname: () => mocks.pathname }));

describe('ProfileShell', () => {
  beforeEach(() => {
    mocks.pathname = '/perfil';
  });

  it('shows the profile sections as a submenu, each one a different route', () => {
    render(
      <ProfileShell>
        <p>contenido</p>
      </ProfileShell>,
    );

    const nav = screen.getByRole('navigation', { name: /secciones del perfil/i });
    const links = Array.from(nav.querySelectorAll('a')).map((a) => [
      a.textContent,
      a.getAttribute('href'),
    ]);
    expect(links).toEqual([
      ['Mis datos', '/perfil'],
      ['Mis anuncios', '/perfil/anuncios'],
      ['Compras y ventas', '/perfil/historial'],
      ['Valoraciones', '/perfil/valoraciones'],
      ['Cobros', '/perfil/cobros'],
      ['Cartera', '/perfil/cartera'],
      ['Alertas', '/perfil/alertas'],
      ['Disputas', '/perfil/disputas'],
      ['Notificaciones', '/perfil/notificaciones'],
    ]);
    expect(screen.getByRole('heading', { level: 1, name: 'Perfil' })).toBeVisible();
    expect(screen.getByText('contenido')).toBeVisible();
  });

  it('marks only the current section', () => {
    mocks.pathname = '/perfil/valoraciones';
    render(<ProfileShell>x</ProfileShell>);

    expect(screen.getByRole('link', { name: 'Valoraciones' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(screen.getByRole('link', { name: 'Mis datos' })).not.toHaveAttribute('aria-current');
  });

  it('does not show the submenu while completing the profile', () => {
    mocks.pathname = '/perfil/completar';
    render(<ProfileShell>paso del registro</ProfileShell>);

    expect(screen.queryByRole('navigation')).not.toBeInTheDocument();
    expect(screen.getByText('paso del registro')).toBeVisible();
  });
});
