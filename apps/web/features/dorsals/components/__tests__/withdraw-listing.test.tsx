import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { WithdrawListing } from '../withdraw-listing.client';

const mocks = vi.hoisted(() => ({
  withdraw: vi.fn(),
  restore: vi.fn(),
  success: vi.fn(),
  error: vi.fn(),
}));

vi.mock('@/features/dorsals/hooks/use-withdraw-listing', () => ({
  useWithdrawListing: () => ({
    withdraw: { mutateAsync: mocks.withdraw, isPending: false },
    restore: { mutateAsync: mocks.restore, isPending: false },
  }),
}));
vi.mock('sonner', () => ({ toast: { success: mocks.success, error: mocks.error } }));

describe('WithdrawListing', () => {
  beforeEach(() => vi.clearAllMocks());

  it('asks before withdrawing and offers to undo it', async () => {
    const user = userEvent.setup();
    render(<WithdrawListing id="d1" raceName="Media de Salamanca" draft={false} />);

    await user.click(screen.getByRole('button', { name: 'Retirar de la venta' }));
    expect(mocks.withdraw).not.toHaveBeenCalled();
    await user.click(screen.getByRole('button', { name: 'Retirar de la venta' }));

    await waitFor(() => expect(mocks.success).toHaveBeenCalled());
    expect(mocks.withdraw).toHaveBeenCalledWith('d1');
    await mocks.success.mock.calls[0]?.[1].action.onClick();
    expect(mocks.restore).toHaveBeenCalledWith({ id: 'd1', publish: true });
  });

  it('says so when it cannot be withdrawn', async () => {
    mocks.withdraw.mockRejectedValueOnce(new Error('409'));
    const user = userEvent.setup();
    render(<WithdrawListing id="d1" raceName="Media de Salamanca" draft />);

    await user.click(screen.getByRole('button', { name: 'Borrar borrador' }));
    await user.click(screen.getByRole('button', { name: 'Borrar borrador' }));

    await waitFor(() => expect(mocks.error).toHaveBeenCalled());
    expect(mocks.success).not.toHaveBeenCalled();
  });
});
