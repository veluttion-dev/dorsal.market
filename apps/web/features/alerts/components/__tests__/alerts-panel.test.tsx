import type { RaceAlert } from '@dorsal/schemas';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AlertsPanel } from '../alerts-panel.client';

const mocks = vi.hoisted(() => ({
  alerts: [] as RaceAlert[],
  isLoading: false,
  isError: false,
  follow: vi.fn(),
  setActive: vi.fn(),
  remove: vi.fn(),
  toastSuccess: vi.fn(),
  toastError: vi.fn(),
}));

vi.mock('sonner', () => ({ toast: { success: mocks.toastSuccess, error: mocks.toastError } }));
vi.mock('../../hooks/use-race-alerts', () => ({
  useRaceAlerts: () => ({
    isLoading: mocks.isLoading,
    isError: mocks.isError,
    data: { items: mocks.alerts, total: mocks.alerts.length },
  }),
  useFollowRace: () => ({ isPending: false, mutate: mocks.follow }),
  useSetAlertActive: () => ({ isPending: false, mutate: mocks.setActive }),
  useDeleteAlert: () => ({ isPending: false, mutate: mocks.remove }),
}));

function alert(race_name: string, extra: Partial<RaceAlert> = {}): RaceAlert {
  return {
    id: crypto.randomUUID(),
    race_name,
    active: true,
    created_at: '2026-12-22T08:00:00.000000',
    last_notified_at: null,
    ...extra,
  };
}

describe('AlertsPanel', () => {
  beforeEach(() => {
    mocks.alerts = [];
    mocks.isLoading = false;
    mocks.isError = false;
    for (const fn of [
      mocks.follow,
      mocks.setActive,
      mocks.remove,
      mocks.toastSuccess,
      mocks.toastError,
    ])
      fn.mockReset();
  });

  it('invites to follow a race when there are no alerts', () => {
    render(<AlertsPanel />);

    expect(screen.getByRole('heading', { level: 2, name: 'Alertas de carrera' })).toBeVisible();
    expect(screen.getByText('Todavía no sigues ninguna carrera')).toBeVisible();
    expect(screen.getByRole('link', { name: 'Ver el calendario' })).toHaveAttribute(
      'href',
      '/calendario',
    );
  });

  it('lists the alerts with their state and last notification', () => {
    mocks.alerts = [
      alert('Maratón Valencia', { last_notified_at: '2026-12-20T10:00:00.000000' }),
      alert('Zegama-Aizkorri', { active: false }),
    ];
    render(<AlertsPanel />);

    expect(screen.getByText('2 de 20 alertas')).toBeVisible();
    const [first, second] = screen.getAllByRole('listitem');
    expect(within(first as HTMLElement).getByText('Activa')).toBeVisible();
    expect(within(first as HTMLElement).getByText(/Último aviso: .*2026/)).toBeVisible();
    expect(within(second as HTMLElement).getByText('En pausa')).toBeVisible();
    expect(within(second as HTMLElement).getByText('Aún sin avisos')).toBeVisible();
  });

  it('pauses an active alert and resumes a paused one', async () => {
    const active = alert('Maratón Valencia');
    const paused = alert('Zegama-Aizkorri', { active: false });
    mocks.alerts = [active, paused];
    render(<AlertsPanel />);
    const user = userEvent.setup();

    await user.click(screen.getByRole('button', { name: 'Pausar la alerta de Maratón Valencia' }));
    await user.click(screen.getByRole('button', { name: 'Reanudar la alerta de Zegama-Aizkorri' }));

    expect(mocks.setActive).toHaveBeenNthCalledWith(
      1,
      { id: active.id, active: false },
      expect.any(Object),
    );
    expect(mocks.setActive).toHaveBeenNthCalledWith(
      2,
      { id: paused.id, active: true },
      expect.any(Object),
    );
  });

  it('deletes an alert and confirms it', async () => {
    const mine = alert('Maratón Valencia');
    mocks.alerts = [mine];
    mocks.remove.mockImplementation((_id, options) => options.onSuccess());
    render(<AlertsPanel />);

    await userEvent
      .setup()
      .click(screen.getByRole('button', { name: 'Borrar la alerta de Maratón Valencia' }));

    expect(mocks.remove).toHaveBeenCalledWith(mine.id, expect.any(Object));
    expect(mocks.toastSuccess).toHaveBeenCalledWith('Alerta de Maratón Valencia borrada');
  });

  it('follows a race typed by the user and clears the field', async () => {
    mocks.follow.mockImplementation((_name, options) => options.onSuccess());
    render(<AlertsPanel />);
    const user = userEvent.setup();

    const input = screen.getByLabelText('Carrera que quieres seguir');
    await user.type(input, '  Maratón Sevilla ');
    await user.click(screen.getByRole('button', { name: 'Seguir carrera' }));

    expect(mocks.follow).toHaveBeenCalledWith('Maratón Sevilla', expect.any(Object));
    expect(input).toHaveValue('');
  });

  it('asks for at least 3 letters instead of calling the back', async () => {
    render(<AlertsPanel />);
    const user = userEvent.setup();

    await user.type(screen.getByLabelText('Carrera que quieres seguir'), '!!');
    await user.click(screen.getByRole('button', { name: 'Seguir carrera' }));

    expect(screen.getByRole('alert')).toHaveTextContent('Escribe al menos 3 letras o números.');
    expect(mocks.follow).not.toHaveBeenCalled();
  });

  it('blocks adding more at the limit', () => {
    mocks.alerts = Array.from({ length: 20 }, (_, i) => alert(`Carrera ${i} Madrid`));
    render(<AlertsPanel />);

    expect(screen.getByLabelText('Carrera que quieres seguir')).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Seguir carrera' })).toBeDisabled();
    expect(screen.getByText(/máximo de 20 alertas/)).toBeVisible();
  });

  it('shows an error when the alerts cannot be loaded', () => {
    mocks.isError = true;
    render(<AlertsPanel />);

    expect(screen.getByRole('alert')).toHaveTextContent('No se pudieron cargar tus alertas.');
  });
});
