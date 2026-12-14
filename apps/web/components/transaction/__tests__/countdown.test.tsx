import { render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Countdown } from '../countdown.client';

describe('Countdown', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-14T10:00:00Z'));
  });
  afterEach(() => vi.useRealTimers());

  it('counts days, hours, minutes and seconds left, reading the back dates as UTC', () => {
    const { container } = render(<Countdown until="2026-12-19T12:03:04" />);
    expect(container).toHaveTextContent('5d 02:03:04');
  });

  it('disappears once the deadline has passed', () => {
    const { container } = render(<Countdown until="2026-12-14T09:59:00" />);
    expect(container).toBeEmptyDOMElement();
  });
});
