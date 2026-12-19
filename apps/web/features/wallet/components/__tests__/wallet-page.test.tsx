import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { WalletPage } from '../wallet-page.client';

const mocks = vi.hoisted(() => ({
  withdraw: vi.fn(),
  topUp: vi.fn(),
  available: 85.5,
}));

vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }));
vi.mock('@/features/wallet/hooks/use-wallet', () => ({
  useWalletSummary: () => ({
    isLoading: false,
    isError: false,
    data: { currency: 'EUR', available_amount: mocks.available, pending_amount: 45 },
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
  useTopUp: () => ({ mutateAsync: mocks.topUp, isPending: false }),
}));

describe('WalletPage', () => {
  beforeEach(() => {
    mocks.withdraw.mockReset().mockResolvedValue({});
    mocks.topUp.mockReset().mockResolvedValue({});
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

  it('validates the IBAN and the amount before withdrawing', async () => {
    const user = userEvent.setup();
    render(<WalletPage />);

    await user.click(screen.getByRole('button', { name: 'Retirar dinero' }));
    await user.type(screen.getByLabelText('IBAN de tu cuenta'), 'ES00');
    await user.type(screen.getByLabelText('Importe (€)'), '1000');
    await user.click(screen.getByRole('button', { name: 'Retirar' }));

    expect(screen.getByText('El IBAN no es válido.')).toBeVisible();
    expect(screen.getByText('No tienes tanto saldo disponible.')).toBeVisible();
    expect(mocks.withdraw).not.toHaveBeenCalled();
  });

  it('withdraws to a bank account', async () => {
    const user = userEvent.setup();
    render(<WalletPage />);

    await user.click(screen.getByRole('button', { name: 'Retirar dinero' }));
    await user.type(screen.getByLabelText('IBAN de tu cuenta'), 'ES91 2100 0418 4502 0005 1332');
    await user.type(screen.getByLabelText('Importe (€)'), '30,50');
    await user.click(screen.getByRole('button', { name: 'Retirar' }));

    await waitFor(() =>
      expect(mocks.withdraw).toHaveBeenCalledWith({
        amount: 30.5,
        method: 'bank',
        destination: 'ES91 2100 0418 4502 0005 1332',
      }),
    );
  });

  it('withdraws to PayPal with an email', async () => {
    const user = userEvent.setup();
    render(<WalletPage />);

    await user.click(screen.getByRole('button', { name: 'Retirar dinero' }));
    await user.click(screen.getByRole('button', { name: 'PayPal' }));
    await user.type(screen.getByLabelText('Correo de tu cuenta de PayPal'), 'ana@example.com');
    await user.click(screen.getByRole('button', { name: 'Todo' }));
    await user.click(screen.getByRole('button', { name: 'Retirar' }));

    await waitFor(() =>
      expect(mocks.withdraw).toHaveBeenCalledWith({
        amount: 85.5,
        method: 'paypal',
        destination: 'ana@example.com',
      }),
    );
  });

  it('tops up with a preset amount', async () => {
    const user = userEvent.setup();
    render(<WalletPage />);

    await user.click(screen.getByRole('button', { name: 'Recargar saldo' }));
    await user.click(screen.getByRole('button', { name: /^50\s*€/ }));
    await user.click(screen.getByRole('button', { name: 'Recargar' }));

    await waitFor(() => expect(mocks.topUp).toHaveBeenCalledWith({ amount: 50 }));
  });

  it('does not let you withdraw when there is nothing to withdraw', () => {
    mocks.available = 0;
    render(<WalletPage />);

    expect(screen.getByRole('button', { name: 'Retirar dinero' })).toBeDisabled();
  });
});
