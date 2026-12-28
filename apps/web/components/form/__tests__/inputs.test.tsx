import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { PhoneInput } from '../phone-input.client';
import { formatRaceTime } from '../race-time-input';

describe('formatRaceTime', () => {
  it.each([
    ['1', '1'],
    ['0130', '01:30'],
    ['013000', '01:30:00'],
    ['01:30:00', '01:30:00'],
    ['1h 30m', '13:0'],
    ['abc', ''],
    ['01300099', '01:30:00'],
  ])('formats %j as %j', (raw, expected) => {
    expect(formatRaceTime(raw)).toBe(expected);
  });
});

describe('PhoneInput', () => {
  it('takes the country from a pasted international number', () => {
    const onChange = vi.fn();
    render(<PhoneInput id="phone" aria-label="Teléfono" value="" onChange={onChange} />);

    fireEvent.change(screen.getByLabelText('Teléfono'), { target: { value: '+33 6 12 34 56 78' } });

    expect(onChange).toHaveBeenCalledWith('+33612345678');
  });

  it('keeps the number when the country changes', () => {
    const onChange = vi.fn();
    render(<PhoneInput id="phone" value="+34600123456" onChange={onChange} />);

    fireEvent.change(screen.getByRole('combobox'), { target: { value: 'PT' } });

    expect(onChange).toHaveBeenCalledWith('+351600123456');
  });
});
