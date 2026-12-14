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
    ['PAYMENT_RECEIVED', 'KM 2'],
    ['TRANSFER_IN_PROGRESS', 'KM 2'],
    ['TRANSFER_SUBMITTED', 'KM 3'],
    ['IN_DISPUTE', 'KM 3'],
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
