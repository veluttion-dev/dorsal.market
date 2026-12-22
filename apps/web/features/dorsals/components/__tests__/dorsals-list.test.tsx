import type { DorsalListResponse } from '@dorsal/schemas';
import { render, screen } from '@testing-library/react';
import { NuqsTestingAdapter } from 'nuqs/adapters/testing';
import { describe, expect, it, vi } from 'vitest';
import { DorsalsListClient } from '../dorsals-list.client';

const mocks = vi.hoisted(() => ({ data: undefined as DorsalListResponse | undefined }));

vi.mock('@/features/dorsals/hooks/use-dorsals-list', () => ({
  useDorsalsList: () => ({ data: mocks.data, isFetching: false, isError: false, refetch: vi.fn() }),
}));
// El botón tiene sus propios tests; aquí solo importa cuándo se ofrece.
vi.mock('@/features/alerts/components/follow-race-button.client', () => ({
  FollowRaceButton: ({ raceName }: { raceName: string }) => (
    <button type="button">Avisarme de {raceName}</button>
  ),
}));

const EMPTY: DorsalListResponse = { items: [], total: 0, page: 1, page_size: 12, total_pages: 0 };

function setup(searchParams: string) {
  mocks.data = EMPTY;
  return render(
    <NuqsTestingAdapter searchParams={searchParams}>
      <DorsalsListClient initialData={EMPTY} />
    </NuqsTestingAdapter>,
  );
}

describe('DorsalsListClient without results', () => {
  it('offers an alert for the race that was searched', () => {
    setup('?race_name=Maratón%20Sevilla');

    expect(screen.getByText('No hay dorsales con esos filtros.')).toBeVisible();
    expect(screen.getByText('¿No encuentras dorsales de «Maratón Sevilla»?')).toBeVisible();
    expect(screen.getByRole('button', { name: 'Avisarme de Maratón Sevilla' })).toBeVisible();
  });

  it('does not offer it when no race was searched', () => {
    setup('?distance=10k');

    expect(screen.getByText('No hay dorsales con esos filtros.')).toBeVisible();
    expect(screen.queryByText(/no encuentras dorsales de/i)).not.toBeInTheDocument();
  });

  it('does not offer it for a blank race search', () => {
    setup('?race_name=%20%20');

    expect(screen.queryByText(/no encuentras dorsales de/i)).not.toBeInTheDocument();
  });
});
