import type { TransactionStatus } from '@dorsal/schemas';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { TrackingCourse } from '../tracking-course.client';

const show = (status: TransactionStatus) =>
  render(
    <TrackingCourse status={status}>
      <p>lo que toca</p>
    </TrackingCourse>,
  );

const current = () => document.querySelector('[aria-current="step"]');

describe('TrackingCourse', () => {
  it.each([
    ['PENDING_PAYMENT', 'Paso 1'],
    ['PAYMENT_RECEIVED', 'Paso 3'],
    ['TRANSFER_IN_PROGRESS', 'Paso 3'],
    ['TRANSFER_SUBMITTED', 'Paso 4'],
    ['IN_DISPUTE', 'Paso 4'],
    ['RELEASED_TO_SELLER', 'Paso 5'],
  ] as const)('puts what to do next inside the current split (%s)', (status, step) => {
    show(status);
    expect(current()).toHaveTextContent(step);
    expect(current()).toHaveTextContent('lo que toca');
  });

  it.each([
    ['REFUNDED_TO_BUYER', 'Reembolsada'],
    ['CANCELLED', 'Cancelada'],
  ] as const)('stops the course when the sale did not happen (%s)', (status, label) => {
    show(status);
    expect(current()).toBeNull();
    expect(screen.getByText(label)).toBeInTheDocument();
    expect(screen.getByText('lo que toca')).toBeInTheDocument();
  });
});
