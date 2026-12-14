import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ConfirmAction } from '../confirm-action.client';

const confirmTransfer = vi.hoisted(() => vi.fn());

vi.mock('@/features/transactions/hooks/use-confirm-transfer', () => ({
  useConfirmTransfer: () => ({
    isPending: false,
    mutateAsync: confirmTransfer,
  }),
}));

vi.mock('@/components/transaction/dispute-dialog.client', () => ({
  DisputeDialog: () => <button type="button">Abrir disputa</button>,
}));

describe('ConfirmAction', () => {
  it('does not allow buyer confirmation while the seller transfer is only in progress', () => {
    render(
      <ConfirmAction
        transactionId="11111111-1111-4111-8111-111111111111"
        status="TRANSFER_IN_PROGRESS"
      />,
    );

    expect(screen.queryByRole('button', { name: /confirmar cambio/i })).not.toBeInTheDocument();
  });

  it('allows buyer confirmation after the seller submits transfer proof', () => {
    render(
      <ConfirmAction
        transactionId="11111111-1111-4111-8111-111111111111"
        status="TRANSFER_SUBMITTED"
      />,
    );

    expect(screen.getByRole('button', { name: /confirmar cambio/i })).toBeVisible();
  });

  it('offers the dispute only once the seller has submitted the proof', () => {
    render(
      <ConfirmAction
        transactionId="11111111-1111-4111-8111-111111111111"
        status="TRANSFER_SUBMITTED"
      />,
    );

    expect(screen.getByRole('button', { name: 'Abrir disputa' })).toBeVisible();
  });

  it.each([
    'PENDING_PAYMENT',
    'PAYMENT_RECEIVED',
    'TRANSFER_IN_PROGRESS',
    'IN_DISPUTE',
    'RELEASED_TO_SELLER',
    'REFUNDED_TO_BUYER',
    'CANCELLED',
  ] as const)('hides the dispute and the confirmation in %s', (status) => {
    render(<ConfirmAction transactionId="11111111-1111-4111-8111-111111111111" status={status} />);

    expect(screen.queryByRole('button', { name: 'Abrir disputa' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /confirmar cambio/i })).not.toBeInTheDocument();
  });

  it('releases the money only after the buyer confirms in the dialog', async () => {
    const user = userEvent.setup();
    render(
      <ConfirmAction
        transactionId="11111111-1111-4111-8111-111111111111"
        status="TRANSFER_SUBMITTED"
      />,
    );

    await user.click(screen.getByRole('button', { name: 'Confirmar cambio' }));
    expect(screen.getByRole('dialog')).toHaveTextContent(/no se puede deshacer/i);
    await user.click(screen.getByRole('button', { name: 'Todavía no' }));
    expect(confirmTransfer).not.toHaveBeenCalled();

    await user.click(screen.getByRole('button', { name: 'Confirmar cambio' }));
    await user.click(screen.getByRole('button', { name: 'Sí, liberar el pago' }));
    expect(confirmTransfer).toHaveBeenCalledTimes(1);
  });
});
