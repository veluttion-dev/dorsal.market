import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import ConfirmationPage from '../page';

const mocks = vi.hoisted(() => ({ status: 'PENDING_PAYMENT' }));

vi.mock('next/navigation', () => ({
  useSearchParams: () => new URLSearchParams('tx=11111111-1111-4111-8111-111111111111'),
}));

vi.mock('@/features/transactions/hooks/use-buyer-transaction', () => ({
  useBuyerTransaction: () => ({ data: { status: mocks.status }, isError: false }),
}));

describe('ConfirmationPage', () => {
  it.each([
    ['PENDING_PAYMENT', 'Pago pendiente'],
    ['PAYMENT_RECEIVED', 'Compra confirmada'],
    ['CANCELLED', 'Reserva cancelada'],
    ['REFUNDED_TO_BUYER', 'Compra reembolsada'],
  ])('titles the page after the real status %s', (status, title) => {
    mocks.status = status;

    render(<ConfirmationPage />);

    expect(screen.getByRole('heading', { name: title })).toBeVisible();
  });
});
