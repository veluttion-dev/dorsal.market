import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { CharCounter } from '../char-counter';

describe('CharCounter', () => {
  it('shows count/min–max when there is a minimum', () => {
    render(<CharCounter id="counter" count={4} min={10} max={1000} />);

    const counter = screen.getByText('4/10–1000');
    expect(counter).toHaveAttribute('id', 'counter');
    expect(counter).toHaveAttribute('aria-live', 'polite');
  });

  it('shows count/max without a minimum', () => {
    render(<CharCounter count={12} max={500} />);

    expect(screen.getByText('12/500')).toBeVisible();
  });

  it.each([
    ['empty with minimum', { count: 0, min: 10, max: 1000 }, false],
    ['below minimum', { count: 9, min: 10, max: 1000 }, true],
    ['at minimum', { count: 10, min: 10, max: 1000 }, false],
    ['at maximum', { count: 1000, min: 10, max: 1000 }, false],
    ['above maximum', { count: 1001, min: 10, max: 1000 }, true],
    ['above maximum without minimum', { count: 501, max: 500 }, true],
    ['empty without minimum', { count: 0, max: 500 }, false],
  ])('marks %s as out of range = %s', (_label, props, outOfRange) => {
    const { container } = render(<CharCounter {...props} />);

    const counter = container.querySelector('p');
    expect(counter?.className.includes('text-red-500')).toBe(outOfRange);
    expect(counter?.className.includes('text-text-secondary')).toBe(!outOfRange);
  });

  it('merges a custom class', () => {
    const { container } = render(<CharCounter count={1} max={2} className="mt-4" />);

    expect(container.querySelector('p')).toHaveClass('mt-4', 'text-right');
  });
});
