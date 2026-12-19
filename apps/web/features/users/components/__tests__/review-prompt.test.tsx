import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ReviewPrompt } from '../review-prompt.client';

const mocks = vi.hoisted(() => ({ mutateAsync: vi.fn() }));

vi.mock('@/features/users/hooks/use-create-review', () => ({
  useCreateReview: () => ({ mutateAsync: mocks.mutateAsync, isPending: false }),
}));
vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

const TX = '11111111-1111-4111-8111-111111111111';

describe('ReviewPrompt', () => {
  beforeEach(() => {
    localStorage.clear();
    mocks.mutateAsync.mockReset();
  });

  it('renders nothing while the operation is not finished', () => {
    render(<ReviewPrompt transactionId={TX} status="TRANSFER_SUBMITTED" />);

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Valorar' })).not.toBeInTheDocument();
  });

  it('opens the modal by itself the first time a finished operation is seen', async () => {
    render(<ReviewPrompt transactionId={TX} status="RELEASED_TO_SELLER" />);

    expect(await screen.findByRole('dialog')).toBeVisible();
    expect(screen.getByText(/solo lo verá la otra persona/i)).toBeVisible();
  });

  it('does not open again on a later visit, but leaves a button to rate', async () => {
    localStorage.setItem(`kmbio:review-prompted:${TX}`, '1');
    render(<ReviewPrompt transactionId={TX} status="RELEASED_TO_SELLER" />);

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    await userEvent.setup().click(screen.getByRole('button', { name: 'Valorar' }));
    expect(await screen.findByRole('dialog')).toBeVisible();
  });

  it('sends the rating and hides the prompt afterwards', async () => {
    mocks.mutateAsync.mockResolvedValueOnce({});
    const user = userEvent.setup();
    render(<ReviewPrompt transactionId={TX} status="RELEASED_TO_SELLER" />);

    await screen.findByRole('dialog');
    await user.click(screen.getByRole('button', { name: '4' }));
    await user.type(screen.getByLabelText(/comentario/i), 'Todo bien');
    await user.click(screen.getByRole('button', { name: /guardar valoracion/i }));

    await waitFor(() =>
      expect(mocks.mutateAsync).toHaveBeenCalledWith({
        transaction_id: TX,
        rating: 4,
        comment: 'Todo bien',
      }),
    );
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(screen.queryByRole('button', { name: 'Valorar' })).not.toBeInTheDocument();
  });
});
