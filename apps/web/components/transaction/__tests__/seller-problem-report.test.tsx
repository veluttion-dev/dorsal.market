import { ApiError } from '@dorsal/api-client';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { SellerProblemReport } from '../seller-problem-report.client';

const TX_ID = '11111111-1111-4111-8111-111111111111';

const mocks = vi.hoisted(() => ({
  mutateAsync: vi.fn(),
  isPending: false,
  toastError: vi.fn(),
  toastSuccess: vi.fn(),
}));

vi.mock('@/features/transactions/hooks/use-seller-problem-report', () => ({
  useSellerProblemReport: () => ({ mutateAsync: mocks.mutateAsync, isPending: mocks.isPending }),
}));

vi.mock('sonner', () => ({
  toast: { error: mocks.toastError, success: mocks.toastSuccess },
}));

function setup() {
  const user = userEvent.setup();
  render(<SellerProblemReport transactionId={TX_ID} />);
  return {
    user,
    message: screen.getByLabelText('Describe el problema'),
    submit: screen.getByRole('button', { name: 'Enviar reporte' }),
  };
}

describe('SellerProblemReport', () => {
  beforeEach(() => {
    mocks.mutateAsync.mockReset();
    mocks.toastError.mockReset();
    mocks.toastSuccess.mockReset();
    mocks.isPending = false;
  });

  it('starts disabled with a 0/10–1000 counter and the minimum explained', () => {
    const { submit } = setup();

    expect(screen.getByText('0/10–1000')).toBeVisible();
    expect(submit).toBeDisabled();
    expect(
      screen.getByText(
        'Escribe al menos 10 caracteres para poder enviar el reporte (te faltan 10).',
      ),
    ).toBeVisible();
  });

  it('counts the trimmed text and enables the button at 10 characters', async () => {
    const { user, message, submit } = setup();

    await user.type(message, '  DNI malo  ');
    expect(screen.getByText('8/10–1000')).toBeVisible();
    expect(screen.getByText(/te faltan 2/)).toBeVisible();
    expect(message).toHaveAttribute('aria-invalid', 'true');
    expect(submit).toBeDisabled();

    await user.clear(message);
    await user.type(message, 'DNI erróneo');
    expect(screen.getByText('11/10–1000')).toBeVisible();
    expect(submit).toBeEnabled();
    expect(screen.queryByText(/te faltan/)).not.toBeInTheDocument();
  });

  it('blocks more than 1000 characters', () => {
    const { message, submit } = setup();

    fireEvent.change(message, { target: { value: 'a'.repeat(1001) } });

    expect(screen.getByText('1001/10–1000')).toBeVisible();
    expect(screen.getByText('El reporte admite como máximo 1000 caracteres.')).toBeVisible();
    expect(submit).toBeDisabled();
  });

  it('sends the trimmed message with the default category and resets', async () => {
    mocks.mutateAsync.mockResolvedValueOnce({ report_id: 'r', status: 'open' });
    const { user, message, submit } = setup();

    await user.type(message, '  El DNI del comprador no coincide  ');
    await user.click(submit);

    expect(mocks.mutateAsync).toHaveBeenCalledWith({
      category: 'buyer_data_issue',
      message: 'El DNI del comprador no coincide',
      files: [],
    });
    await waitFor(() => expect(mocks.toastSuccess).toHaveBeenCalledWith('Reporte enviado'));
    expect(message).toHaveValue('');
  });

  it('shows the backend error inline and keeps the text', async () => {
    mocks.mutateAsync.mockRejectedValueOnce(
      new ApiError('HTTP 409', 409, {
        detail: `Transaction ${TX_ID} already has an active seller problem report`,
      }),
    );
    const { user, message, submit } = setup();

    await user.type(message, 'El DNI del comprador no coincide');
    await user.click(submit);

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Ya tienes un reporte abierto para esta operación.',
    );
    expect(mocks.toastError).toHaveBeenCalledWith(
      'Ya tienes un reporte abierto para esta operación.',
    );
    expect(message).toHaveValue('El DNI del comprador no coincide');
    expect(message).toHaveAttribute(
      'aria-describedby',
      'seller-problem-counter seller-problem-error',
    );

    await user.type(message, '.');
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('shows a 422 list in Spanish', async () => {
    mocks.mutateAsync.mockRejectedValueOnce(
      new ApiError('HTTP 422', 422, {
        detail: [
          {
            loc: ['body', 'message'],
            msg: 'String should have at least 10 characters',
            type: 'string_too_short',
            ctx: { min_length: 10 },
          },
        ],
      }),
    );
    const { user, message, submit } = setup();

    await user.type(message, 'El DNI del comprador no coincide');
    await user.click(submit);

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Revisa los datos: Mensaje: debe tener al menos 10 caracteres.',
    );
  });

  it('keeps the button disabled while sending', async () => {
    mocks.isPending = true;
    const { user, message, submit } = setup();

    await user.type(message, 'El DNI del comprador no coincide');

    expect(submit).toBeDisabled();
  });
});
