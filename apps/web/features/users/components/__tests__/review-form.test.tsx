import { ApiError } from '@dorsal/api-client';
import { TransactionStatus } from '@dorsal/schemas';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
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

  it('shows a x/500 counter and caps the comment at 500 characters', async () => {
    const user = userEvent.setup();
    render(
      <ReviewForm
        transactionId="11111111-1111-4111-8111-111111111111"
        status="RELEASED_TO_SELLER"
      />,
    );
    const comment = screen.getByLabelText(/comentario/i);

    expect(screen.getByText('0/500')).toBeVisible();
    expect(comment).toHaveAttribute('maxlength', '500');
    expect(comment).toHaveAttribute('aria-describedby', 'review-comment-counter');

    await user.type(comment, 'Muy bien');
    expect(screen.getByText('8/500')).toBeVisible();

    fireEvent.change(comment, { target: { value: 'a'.repeat(500) } });
    expect(screen.getByText('500/500')).toBeVisible();
  });

  it('shows a translated backend error and keeps the form', async () => {
    mocks.mutateAsync.mockRejectedValueOnce(
      new ApiError('HTTP 400', 400, {
        detail: 'Transaction 11111111-1111-4111-8111-111111111111 is not reviewable',
      }),
    );
    const user = userEvent.setup();
    render(
      <ReviewForm
        transactionId="11111111-1111-4111-8111-111111111111"
        status="RELEASED_TO_SELLER"
      />,
    );

    await user.click(screen.getByRole('button', { name: /guardar valoracion/i }));

    await waitFor(() =>
      expect(mocks.toastError).toHaveBeenCalledWith('Solo puedes valorar operaciones finalizadas.'),
    );
    expect(screen.getByRole('button', { name: /guardar valoracion/i })).toBeVisible();
  });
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
