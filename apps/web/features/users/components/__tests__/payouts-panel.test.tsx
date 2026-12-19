import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { PayoutsPanel } from '../payouts-panel';

describe('PayoutsPanel', () => {
  it('links to payout onboarding and to the wallet', () => {
    render(<PayoutsPanel />);

    expect(screen.getByRole('link', { name: /configurar cobros/i })).toHaveAttribute(
      'href',
      '/vender/onboarding',
    );
    expect(screen.getByRole('link', { name: /ir a la cartera/i })).toHaveAttribute(
      'href',
      '/perfil/cartera',
    );
  });
});
