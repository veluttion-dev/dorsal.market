import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { MedalInput } from '../medal-input.client';
import { MedalRating, formatRating } from '../medal-rating';

describe('MedalRating', () => {
  it('exposes the rating as an accessible image and fills as many medals as the rounded value', () => {
    const { container } = render(<MedalRating value={3.6} label="3,6 de 5 medallas" />);

    expect(screen.getByRole('img', { name: '3,6 de 5 medallas' })).toBeInTheDocument();
    expect(container.querySelectorAll('svg.fill-coral')).toHaveLength(4);
    expect(container.querySelectorAll('svg')).toHaveLength(5);
  });

  it('shows every medal empty when there is no rating yet', () => {
    const { container } = render(<MedalRating value={null} label="Sin valoraciones" />);

    expect(container.querySelectorAll('svg.fill-coral')).toHaveLength(0);
  });

  it('formats the average with the decimal separator of the locale', () => {
    expect(formatRating(4.75, 'es')).toBe('4,8');
    expect(formatRating(4, 'en')).toBe('4.0');
  });
});

describe('MedalInput', () => {
  it('reports the chosen medal and names the level', async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(<MedalInput value={5} onChange={onChange} />);

    expect(screen.getByText('¡Medalla de oro!')).toBeVisible();
    await user.click(screen.getByRole('button', { name: '2' }));

    expect(onChange).toHaveBeenCalledWith(2);
  });
});
