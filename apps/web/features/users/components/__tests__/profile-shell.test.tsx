import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ProfileShell } from '../profile-shell.client';

const mocks = vi.hoisted(() => ({ pathname: '/perfil' }));

vi.mock('next/navigation', () => ({ usePathname: () => mocks.pathname }));

describe('ProfileShell', () => {
  beforeEach(() => {
    mocks.pathname = '/perfil';
  });

  it('groups the sections in four and shows the pages of the current group', () => {
    mocks.pathname = '/perfil/historial';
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
      ['Cuenta', '/perfil'],
      ['Actividad', '/perfil/anuncios'],
      ['Dinero', '/perfil/cartera'],
      ['Avisos', '/perfil/notificaciones'],
      ['Mis anuncios', '/perfil/anuncios'],
      ['Compras y ventas', '/perfil/historial'],
      ['Disputas', '/perfil/disputas'],
    ]);
    expect(screen.getByRole('heading', { level: 1, name: 'Perfil' })).toBeVisible();
    expect(screen.getByText('contenido')).toBeVisible();
  });

  it('marks only the current section and its group', () => {
    mocks.pathname = '/perfil/valoraciones';
    render(<ProfileShell>x</ProfileShell>);

    expect(screen.getByRole('link', { name: 'Valoraciones' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(screen.getByRole('link', { name: 'Cuenta' })).toHaveAttribute('aria-current', 'true');
    expect(screen.getByRole('link', { name: 'Mis datos' })).not.toHaveAttribute('aria-current');
  });

  it('does not show the submenu while completing the profile', () => {
    mocks.pathname = '/perfil/completar';
    render(<ProfileShell>paso del registro</ProfileShell>);

    expect(screen.queryByRole('navigation')).not.toBeInTheDocument();
    expect(screen.getByText('paso del registro')).toBeVisible();
  });
});
