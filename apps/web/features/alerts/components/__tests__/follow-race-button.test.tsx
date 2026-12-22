import type { RaceAlert } from '@dorsal/schemas';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { FollowRaceButton } from '../follow-race-button.client';

const mocks = vi.hoisted(() => ({
  status: 'authenticated' as 'authenticated' | 'unauthenticated' | 'loading',
  alerts: [] as RaceAlert[],
  isLoading: false,
  follow: vi.fn(),
  remove: vi.fn(),
  toastSuccess: vi.fn(),
  toastError: vi.fn(),
}));

vi.mock('next-auth/react', () => ({ useSession: () => ({ status: mocks.status }) }));
vi.mock('next/navigation', () => ({ usePathname: () => '/calendario/2027' }));
vi.mock('sonner', () => ({ toast: { success: mocks.toastSuccess, error: mocks.toastError } }));
vi.mock('../../hooks/use-race-alerts', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../hooks/use-race-alerts')>()),
  useRaceAlerts: () => ({
    isLoading: mocks.isLoading,
    data: { items: mocks.alerts, total: mocks.alerts.length },
  }),
  useFollowRace: () => ({ isPending: false, mutate: mocks.follow }),
  useDeleteAlert: () => ({ isPending: false, mutate: mocks.remove }),
}));

function alert(race_name: string, active = true): RaceAlert {
  return {
    id: crypto.randomUUID(),
    race_name,
    active,
    created_at: '2026-12-22T08:00:00.000000',
    last_notified_at: null,
  };
}

const RACE = 'Maratón Valencia';

describe('FollowRaceButton', () => {
  beforeEach(() => {
    mocks.status = 'authenticated';
    mocks.alerts = [];
    mocks.isLoading = false;
    for (const fn of [mocks.follow, mocks.remove, mocks.toastSuccess, mocks.toastError])
      fn.mockReset();
  });

  it('sends a signed-out user to log in and back to the same page', () => {
    mocks.status = 'unauthenticated';
    render(<FollowRaceButton raceName={RACE} />);

    const link = screen.getByRole('link', {
      name: /inicia sesión para recibir avisos de maratón valencia/i,
    });
    expect(link).toHaveAttribute('href', '/login?callbackUrl=%2Fcalendario%2F2027');
  });

  it('is disabled while the session loads', () => {
    mocks.status = 'loading';
    render(<FollowRaceButton raceName={RACE} />);

    expect(screen.getByRole('button', { name: /avisarme/i })).toBeDisabled();
  });

  it('follows the race on click and confirms it', async () => {
    mocks.follow.mockImplementation((_name, options) => options.onSuccess());
    render(<FollowRaceButton raceName={RACE} />);

    const button = screen.getByRole('button', {
      name: /avisarme cuando haya dorsales de maratón valencia/i,
    });
    expect(button).toHaveAttribute('aria-pressed', 'false');
    await userEvent.setup().click(button);

    expect(mocks.follow).toHaveBeenCalledWith(RACE, expect.any(Object));
    expect(mocks.toastSuccess).toHaveBeenCalledWith(expect.stringContaining(RACE));
  });

  it('shows the error when saving fails', async () => {
    mocks.follow.mockImplementation((_name, options) => options.onError());
    render(<FollowRaceButton raceName={RACE} />);

    await userEvent.setup().click(screen.getByRole('button', { name: /avisarme/i }));

    expect(mocks.toastError).toHaveBeenCalledWith(
      'No se pudo guardar la alerta. Inténtalo de nuevo.',
    );
  });

  it('shows «Con aviso» for a followed race and unfollows on click', async () => {
    const mine = alert('maraton valencia');
    mocks.alerts = [mine];
    mocks.remove.mockImplementation((_id, options) => options.onSuccess());
    render(<FollowRaceButton raceName={RACE} />);

    const button = screen.getByRole('button', {
      name: /dejar de recibir avisos de maratón valencia/i,
    });
    expect(button).toHaveAttribute('aria-pressed', 'true');
    expect(button).toHaveTextContent('Con aviso');
    await userEvent.setup().click(button);

    expect(mocks.remove).toHaveBeenCalledWith(mine.id, expect.any(Object));
    expect(mocks.toastSuccess).toHaveBeenCalled();
  });

  it('offers to follow again when the alert for the race is paused', () => {
    mocks.alerts = [alert(RACE, false)];
    render(<FollowRaceButton raceName={RACE} />);

    expect(screen.getByRole('button', { name: /avisarme cuando haya dorsales/i })).toHaveAttribute(
      'aria-pressed',
      'false',
    );
  });

  it('links to the alerts when a more general one already covers the race', () => {
    mocks.alerts = [alert('valencia')];
    render(<FollowRaceButton raceName="10K Valencia Ibercaja" />);

    const link = screen.getByRole('link', { name: /con tu alerta «valencia»/i });
    expect(link).toHaveAttribute('href', '/perfil/alertas');
    expect(link).toHaveTextContent('Con aviso');
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('does not call the back when the user is at the limit with every alert active', async () => {
    mocks.alerts = Array.from({ length: 20 }, (_, i) => alert(`Carrera ${i} Madrid`));
    render(<FollowRaceButton raceName="Otra carrera" />);

    await userEvent.setup().click(screen.getByRole('button', { name: /avisarme/i }));

    expect(mocks.follow).not.toHaveBeenCalled();
    expect(mocks.toastError).toHaveBeenCalledWith(expect.stringContaining('20'));
  });
});
