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
    ['PENDING_PAYMENT', 'SALIDA'],
    ['PAYMENT_RECEIVED', '10K'],
    ['TRANSFER_IN_PROGRESS', '10K'],
    ['TRANSFER_SUBMITTED', '21K'],
    ['IN_DISPUTE', '21K'],
    ['RELEASED_TO_SELLER', 'META'],
  ] as const)('puts what to do next inside the current split (%s)', (status, km) => {
    show(status);
    expect(current()).toHaveTextContent(km);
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
