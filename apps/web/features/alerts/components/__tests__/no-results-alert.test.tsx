import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { NoResultsAlert } from '../no-results-alert.client';

vi.mock('../follow-race-button.client', () => ({
  FollowRaceButton: ({ raceName }: { raceName: string }) => (
    <button type="button">Avisarme de {raceName}</button>
  ),
}));

describe('NoResultsAlert', () => {
  it('offers to be told when a dorsal of the searched race is listed', () => {
    render(<NoResultsAlert raceName="Maratón Sevilla" />);

    expect(screen.getByText('¿No encuentras dorsales de «Maratón Sevilla»?')).toBeVisible();
    expect(screen.getByRole('button', { name: 'Avisarme de Maratón Sevilla' })).toBeVisible();
  });
});
