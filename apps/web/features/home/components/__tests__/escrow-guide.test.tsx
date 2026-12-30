import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { EscrowGuide } from '../escrow-guide.client';

/** La guía solo corre cuando está a la vista. */
class AlwaysVisible {
  constructor(private callback: IntersectionObserverCallback) {}
  observe() {
    this.callback(
      [{ intersectionRatio: 1 } as IntersectionObserverEntry],
      this as unknown as IntersectionObserver,
    );
  }
  disconnect() {}
}

const currentStep = () => screen.getByRole('button', { current: 'step' });
const wait = (ms: number) => {
  // Un temporizador por fase: hay que dejar que React repinte entre uno y otro.
  for (let elapsed = 0; elapsed < ms; elapsed += 100) act(() => vi.advanceTimersByTime(100));
};

describe('EscrowGuide', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.stubGlobal('IntersectionObserver', AlwaysVisible);
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('chains the steps on its own', () => {
    render(<EscrowGuide />);
    expect(currentStep()).toHaveTextContent('Paso 1');
    wait(2800);
    expect(currentStep()).toHaveTextContent('Paso 2');
    expect(screen.queryByRole('button', { name: 'Reanudar animación' })).not.toBeInTheDocument();
  });

  it('stays on the chosen step with its explanation until the animation is resumed', () => {
    render(<EscrowGuide />);
    fireEvent.click(screen.getByRole('button', { name: /Paso 3/ }));
    wait(12000);
    expect(currentStep()).toHaveTextContent('Paso 3');
    expect(screen.getByText(/sube una prueba/)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Reanudar animación' }));
    expect(currentStep()).toHaveTextContent('Paso 4');
    wait(2800);
    expect(currentStep()).toHaveTextContent('Paso 5');
  });

  it('invites to open every split with a visible «Más detalles» label', () => {
    render(<EscrowGuide />);
    const steps = screen.getAllByRole('button', { name: /Más detalles/ });
    expect(steps).toHaveLength(5);
    expect(steps.map((step) => step.getAttribute('aria-controls'))).toEqual(
      Array(5).fill('escrow-detail'),
    );
    expect(screen.getByRole('button', { name: /^Paso 1/ })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Paso 2/ })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Paso 3/ })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Paso 4/ })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Paso 5/ })).toBeInTheDocument();
  });

  it('pauses and resumes the chain from the same button', () => {
    render(<EscrowGuide />);
    fireEvent.click(screen.getByRole('button', { name: 'Pausar' }));
    wait(6000);
    expect(currentStep()).toHaveTextContent('Paso 1');

    fireEvent.click(screen.getByRole('button', { name: 'Reanudar animación' }));
    wait(2800);
    expect(currentStep()).toHaveTextContent('Paso 2');
  });
});
