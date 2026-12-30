import type { Race } from '@dorsal/schemas';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { NuqsTestingAdapter } from 'nuqs/adapters/testing';
import { describe, expect, it, vi } from 'vitest';
import { RaceCalendar } from '../race-calendar.client';

// El botón «Avisarme» tiene sus propios tests; aquí solo importa que cada carrera lo lleve.
vi.mock('@/features/alerts/components/follow-race-button.client', () => ({
  FollowRaceButton: ({ raceName }: { raceName: string }) => (
    <button type="button">Avisarme de {raceName}</button>
  ),
}));

const races: Race[] = [
  {
    id: 'a',
    name: 'Maratón Valencia',
    date: '2027-12-05',
    city: 'Valencia',
    province: 'Valencia',
    distances: ['42k'],
    url: 'https://example.org/valencia',
  },
  {
    id: 'b',
    name: 'Zegama-Aizkorri',
    date: '2027-05-30',
    city: 'Zegama',
    province: 'Gipuzkoa',
    distances: ['trail'],
    url: 'https://example.org/zegama',
  },
];

function setup(searchParams = '') {
  return render(
    <NuqsTestingAdapter searchParams={searchParams}>
      <RaceCalendar races={races} />
    </NuqsTestingAdapter>,
  );
}

describe('RaceCalendar', () => {
  it('shows one month at a time and loads the next one on demand', () => {
    setup();
    expect(screen.queryByRole('heading', { name: 'Diciembre' })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Ver las carreras de Diciembre' }));
    expect(screen.getByRole('heading', { name: 'Mayo' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Diciembre' })).toBeInTheDocument();
    expect(screen.getByText('Zegama-Aizkorri')).toBeInTheDocument();
    expect(screen.getByText('Maratón Valencia')).toBeInTheDocument();
  });

  it('finds a race by name without accents', () => {
    setup();
    fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'maraton' } });
    expect(screen.getByText('Maratón Valencia')).toBeInTheDocument();
    expect(screen.queryByText('Zegama-Aizkorri')).not.toBeInTheDocument();
  });

  it('starts from the filters in the URL', () => {
    setup('?province=Gipuzkoa');
    expect(screen.getByText('Zegama-Aizkorri')).toBeInTheDocument();
    expect(screen.queryByText('Maratón Valencia')).not.toBeInTheDocument();
  });

  it('tells the runner when nothing matches and offers to clear the filters', () => {
    setup('?q=inexistente');
    expect(screen.getByText('No hay carreras así')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Quitar filtros' }));
    expect(screen.getByText('Zegama-Aizkorri')).toBeInTheDocument();
  });

  it('links each race to its bibs for sale and to its official site', () => {
    setup();
    const item = screen.getByText('Zegama-Aizkorri').closest('li') as HTMLElement;
    const bibs = within(item).getByRole('link', { name: 'Ver dorsales' });
    expect(bibs.getAttribute('href')).toContain('race_name=Zegama-Aizkorri');
    const official = within(item).getByRole('link', { name: /Web oficial/ });
    expect(official).toHaveAttribute('href', 'https://example.org/zegama');
    expect(official).toHaveAttribute('rel', expect.stringContaining('noopener'));
  });

  it('offers an alert on every race card', () => {
    setup();
    fireEvent.click(screen.getByRole('button', { name: 'Ver las carreras de Diciembre' }));
    const item = screen.getByText('Zegama-Aizkorri').closest('li') as HTMLElement;
    expect(within(item).getByRole('button', { name: 'Avisarme de Zegama-Aizkorri' })).toBeVisible();
    expect(screen.getAllByRole('button', { name: /^Avisarme de/ })).toHaveLength(2);
  });
});
