import { ApiError } from '@dorsal/api-client';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { DisputeDialog } from '../dispute-dialog.client';

const TX_ID = '11111111-1111-4111-8111-111111111111';

const mocks = vi.hoisted(() => ({
  mutateAsync: vi.fn(),
  isPending: false,
  toastError: vi.fn(),
  toastSuccess: vi.fn(),
  hookArgs: [] as string[],
}));

vi.mock('@/features/transactions/hooks/use-open-dispute', () => ({
  useOpenDispute: (transactionId: string) => {
    mocks.hookArgs.push(transactionId);
    return { mutateAsync: mocks.mutateAsync, isPending: mocks.isPending };
  },
}));

vi.mock('sonner', () => ({
  toast: { error: mocks.toastError, success: mocks.toastSuccess },
}));

async function openDialog() {
  const user = userEvent.setup();
  render(<DisputeDialog transactionId={TX_ID} />);
  await user.click(screen.getByRole('button', { name: 'Abrir disputa' }));
  const reason = await screen.findByLabelText('Motivo de la disputa');
  const submit = screen
    .getAllByRole('button', { name: 'Abrir disputa' })
    .find((button) => button.closest('[role="dialog"]'));
  if (!submit) throw new Error('submit button not found');
  return { user, reason, submit };
}

describe('DisputeDialog', () => {
  beforeEach(() => {
    mocks.mutateAsync.mockReset();
    mocks.toastError.mockReset();
    mocks.toastSuccess.mockReset();
    mocks.isPending = false;
    mocks.hookArgs = [];
  });

  it('uses the open dispute hook of its transaction', async () => {
    await openDialog();

    expect(mocks.hookArgs).toContain(TX_ID);
  });

  it('starts with a 0/10–1000 counter, a disabled button and the minimum explained', async () => {
    const { reason, submit } = await openDialog();

    expect(screen.getByText('0/10–1000')).toBeVisible();
    expect(submit).toBeDisabled();
    expect(
      screen.getByText(
        'Escribe al menos 10 caracteres para poder abrir la disputa (te faltan 10).',
      ),
    ).toBeVisible();
    expect(reason).toHaveAttribute('aria-invalid', 'false');
  });

  it('keeps the button disabled below 10 trimmed characters and says how many are missing', async () => {
    const { user, reason, submit } = await openDialog();

    await user.type(reason, '  No llegó  ');

    expect(screen.getByText('8/10–1000')).toBeVisible();
    expect(screen.getByText(/te faltan 2/)).toBeVisible();
    expect(submit).toBeDisabled();
    expect(reason).toHaveAttribute('aria-invalid', 'true');
  });

  it('enables the button at 10 characters and hides the hint', async () => {
    const { user, reason, submit } = await openDialog();

    await user.type(reason, 'No llegó!!');

    expect(screen.getByText('10/10–1000')).toBeVisible();
    expect(submit).toBeEnabled();
    expect(screen.queryByText(/te faltan/)).not.toBeInTheDocument();
    expect(reason).toHaveAttribute('aria-describedby', 'dispute-reason-counter');
  });

  it('blocks more than 1000 characters with the maximum hint', async () => {
    const { reason, submit } = await openDialog();

    fireEvent.change(reason, { target: { value: 'a'.repeat(1001) } });

    expect(screen.getByText('1001/10–1000')).toBeVisible();
    expect(screen.getByText('El motivo admite como máximo 1000 caracteres.')).toBeVisible();
    expect(submit).toBeDisabled();
  });

  it('submits the trimmed reason, closes and resets on success', async () => {
    mocks.mutateAsync.mockResolvedValueOnce({});
    const { user, reason, submit } = await openDialog();

    await user.type(reason, '  El vendedor no ha hecho el cambio de titular  ');
    await user.click(submit);

    expect(mocks.mutateAsync).toHaveBeenCalledWith({
      reason: 'El vendedor no ha hecho el cambio de titular',
    });
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(mocks.toastSuccess).toHaveBeenCalledWith('Disputa abierta');

    await user.click(screen.getByRole('button', { name: 'Abrir disputa' }));
    expect(await screen.findByLabelText('Motivo de la disputa')).toHaveValue('');
  });

  it('shows a 409 from the backend inside the dialog and keeps it open', async () => {
    mocks.mutateAsync.mockRejectedValueOnce(
      new ApiError('HTTP 409', 409, {
        detail: 'Cannot open dispute: current status is PAYMENT_RECEIVED',
      }),
    );
    const { user, reason, submit } = await openDialog();

    await user.type(reason, 'El vendedor no contesta');
    await user.click(submit);

    const message =
      'Solo puedes abrir una disputa cuando el vendedor haya enviado la prueba del cambio. Estado actual: Pago recibido.';
    expect(await screen.findByRole('alert')).toHaveTextContent(message);
    expect(mocks.toastError).toHaveBeenCalledWith(message);
    expect(mocks.toastSuccess).not.toHaveBeenCalled();
    expect(screen.getByRole('dialog')).toBeVisible();
    expect(reason).toHaveAttribute(
      'aria-describedby',
      'dispute-reason-counter dispute-reason-error',
    );
  });

  it('clears the backend error when the reason is edited', async () => {
    mocks.mutateAsync.mockRejectedValueOnce(new ApiError('HTTP 409', 409, undefined));
    const { user, reason, submit } = await openDialog();
    await user.type(reason, 'El vendedor no contesta');
    await user.click(submit);
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'La operación no es posible en el estado actual.',
    );

    await user.type(reason, '.');

    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('disables the button while the request is pending', async () => {
    mocks.isPending = true;
    const { user, reason, submit } = await openDialog();

    await user.type(reason, 'El vendedor no contesta');

    expect(submit).toBeDisabled();
  });
});
