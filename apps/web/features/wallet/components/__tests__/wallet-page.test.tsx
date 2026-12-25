import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { WalletPage } from '../wallet-page.client';

const mocks = vi.hoisted(() => ({
  withdraw: vi.fn(),
  payoutsEnabled: true,
  available: 85.5,
}));

vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }));
vi.mock('@/features/wallet/hooks/use-wallet', () => ({
  useWalletSummary: () => ({
    isLoading: false,
    isError: false,
    data: {
      currency: 'EUR',
      available_amount: mocks.available,
      pending_amount: 45,
      payouts_enabled: mocks.payoutsEnabled,
    },
  }),
  useWalletMovements: () => ({
    isLoading: false,
    data: {
      items: [
        {
          id: 'a',
          type: 'SALE_RELEASED',
          amount: 62,
          status: 'COMPLETED',
          description: 'Venta · Media Maratón',
          created_at: '2026-12-10T10:00:00Z',
        },
        {
          id: 'b',
          type: 'WITHDRAWAL',
          amount: -40,
          status: 'PENDING',
          description: null,
          created_at: '2026-12-16T10:00:00Z',
        },
      ],
    },
  }),
  useWithdraw: () => ({ mutateAsync: mocks.withdraw, isPending: false }),
}));

describe('WalletPage', () => {
  beforeEach(() => {
    mocks.withdraw.mockReset().mockResolvedValue({});
    mocks.payoutsEnabled = true;
    mocks.available = 85.5;
  });

  it('shows the available and pending balance and the movements', () => {
    render(<WalletPage />);

    expect(screen.getByText(/85,50/)).toBeVisible();
    expect(screen.getByText(/45\s*€/)).toBeVisible();
    expect(screen.getByText('Venta · Media Maratón')).toBeVisible();
    // Sin descripción se usa el nombre del tipo, y la retirada sale pendiente y en negativo.
    expect(screen.getByText('Retirada')).toBeVisible();
    expect(screen.getByText(/· Pendiente/)).toBeVisible();
  });

  it('validates the amount before withdrawing', async () => {
    const user = userEvent.setup();
    render(<WalletPage />);

    await user.click(screen.getByRole('button', { name: 'Retirar dinero' }));
    await user.type(screen.getByLabelText('Importe (€)'), '1000');
    await user.click(screen.getByRole('button', { name: 'Retirar' }));

    expect(screen.getByText('No tienes tanto saldo disponible.')).toBeVisible();
    expect(mocks.withdraw).not.toHaveBeenCalled();
  });

  it('reuses the idempotency key when the same withdrawal is retried', async () => {
    mocks.withdraw.mockRejectedValueOnce(new Error('network'));
    const user = userEvent.setup();
    render(<WalletPage />);

    await user.click(screen.getByRole('button', { name: 'Retirar dinero' }));
    await user.type(screen.getByLabelText('Importe (€)'), '30,50');
    await user.click(screen.getByRole('button', { name: 'Retirar' }));
    await user.click(screen.getByRole('button', { name: 'Retirar' }));

    await waitFor(() => expect(mocks.withdraw).toHaveBeenCalledTimes(2));
    const [first, second] = mocks.withdraw.mock.calls;
    expect(first?.[0].input).toEqual({ amount: 30.5 });
    expect(second?.[0].idempotencyKey).toBe(first?.[0].idempotencyKey);
  });

  it('does not let you withdraw when there is nothing to withdraw', () => {
    mocks.available = 0;
    render(<WalletPage />);

    expect(screen.getByRole('button', { name: 'Retirar dinero' })).toBeDisabled();
  });

  it('sends a seller without payouts to the onboarding', () => {
    mocks.payoutsEnabled = false;
    render(<WalletPage />);

    expect(screen.getByRole('button', { name: 'Retirar dinero' })).toBeDisabled();
    expect(screen.getByRole('link', { name: 'Activar cobros' })).toHaveAttribute(
      'href',
      '/vender/onboarding',
    );
  });
});
