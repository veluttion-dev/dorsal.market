import { TransactionStatus } from '@dorsal/schemas';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ReviewForm, isReviewableStatus } from '../review-form.client';

const mocks = vi.hoisted(() => ({
  mutateAsync: vi.fn(),
  toastSuccess: vi.fn(),
  toastError: vi.fn(),
}));

vi.mock('@/features/users/hooks/use-create-review', () => ({
  useCreateReview: () => ({ mutateAsync: mocks.mutateAsync, isPending: false }),
}));

vi.mock('sonner', () => ({
  toast: { success: mocks.toastSuccess, error: mocks.toastError },
}));

describe('ReviewForm', () => {
  beforeEach(() => {
    mocks.mutateAsync.mockReset();
    mocks.toastSuccess.mockReset();
    mocks.toastError.mockReset();
  });

  it('submits a rating for final transactions', async () => {
    mocks.mutateAsync.mockResolvedValueOnce({});
    const user = userEvent.setup();

    render(
      <ReviewForm
        transactionId="11111111-1111-4111-8111-111111111111"
        status="RELEASED_TO_SELLER"
      />,
    );

    await user.click(screen.getByRole('button', { name: '5' }));
    await user.type(screen.getByLabelText(/comentario/i), 'Todo perfecto');
    await user.click(screen.getByRole('button', { name: /guardar valoracion/i }));

    await waitFor(() =>
      expect(mocks.mutateAsync).toHaveBeenCalledWith({
        transaction_id: '11111111-1111-4111-8111-111111111111',
        rating: 5,
        comment: 'Todo perfecto',
      }),
    );
    expect(mocks.toastSuccess).toHaveBeenCalledWith('Valoracion guardada');
  });

  it('hides the form and shows a controlled message when review already exists', async () => {
    const error = Object.assign(new Error('HTTP 409'), { status: 409 });
    mocks.mutateAsync.mockRejectedValueOnce(error);
    const user = userEvent.setup();

    render(
      <ReviewForm
        transactionId="11111111-1111-4111-8111-111111111111"
        status="RELEASED_TO_SELLER"
      />,
    );

    await user.click(screen.getByRole('button', { name: /guardar valoracion/i }));

    await waitFor(() =>
      expect(mocks.toastError).toHaveBeenCalledWith('Ya habias valorado esta operacion'),
    );
    expect(screen.queryByRole('button', { name: /guardar valoracion/i })).not.toBeInTheDocument();
  });

  it('stays hidden until the transaction is reviewable', () => {
    const { container } = render(
      <ReviewForm transactionId="11111111-1111-4111-8111-111111111111" status="PAYMENT_RECEIVED" />,
    );

    expect(container).toBeEmptyDOMElement();
  });

  it('submits a rating for refunded transactions', async () => {
    mocks.mutateAsync.mockResolvedValueOnce({});
    const user = userEvent.setup();

    render(
      <ReviewForm
        transactionId="22222222-2222-4222-8222-222222222222"
        status="REFUNDED_TO_BUYER"
      />,
    );

    await user.click(screen.getByRole('button', { name: '2' }));
    await user.click(screen.getByRole('button', { name: /guardar valoracion/i }));

    await waitFor(() =>
      expect(mocks.mutateAsync).toHaveBeenCalledWith({
        transaction_id: '22222222-2222-4222-8222-222222222222',
        rating: 2,
        comment: undefined,
      }),
    );
    expect(mocks.toastSuccess).toHaveBeenCalledWith('Valoracion guardada');
  });

  it.each(['CANCELLED', 'IN_DISPUTE', 'TRANSFER_SUBMITTED'] as const)(
    'stays hidden for non final status %s',
    (status) => {
      const { container } = render(
        <ReviewForm transactionId="11111111-1111-4111-8111-111111111111" status={status} />,
      );

      expect(container).toBeEmptyDOMElement();
    },
  );
});

describe('isReviewableStatus', () => {
  const reviewable: TransactionStatus[] = ['RELEASED_TO_SELLER', 'REFUNDED_TO_BUYER'];

  it.each(TransactionStatus.options)('classifies %s', (status) => {
    expect(isReviewableStatus(status)).toBe(reviewable.includes(status));
  });

  it('accepts REFUNDED_TO_BUYER as a final reviewable status', () => {
    expect(isReviewableStatus('REFUNDED_TO_BUYER')).toBe(true);
  });
});
