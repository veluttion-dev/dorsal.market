import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { TrackingStep } from '../tracking-step';

describe('TrackingStep', () => {
  it('marks backend timeline steps without completion date as pending', () => {
    render(
      <TrackingStep
        event={{
          key: 'payment_held',
          label: 'Pago retenido',
          completed_at: null,
        }}
      />,
    );

    expect(screen.getByText('Pago retenido')).toBeVisible();
    expect(screen.getByText('Paso pendiente')).toBeInTheDocument();
    expect(screen.queryByText('Paso completado')).not.toBeInTheDocument();
  });

  it('marks backend timeline steps with completion date as completed', () => {
    render(
      <TrackingStep
        event={{
          key: 'payment_held',
          label: 'Pago retenido',
          completed_at: '2026-07-19T19:17:16Z',
        }}
      />,
    );

    expect(screen.getByText('Paso completado')).toBeInTheDocument();
    expect(screen.queryByText('Paso pendiente')).not.toBeInTheDocument();
  });

  it('translates a known backend key and ignores the English backend label', () => {
    render(
      <TrackingStep
        event={{ key: 'payment_held', label: 'Payment held', completed_at: '2026-07-19T19:17:16Z' }}
      />,
    );

    expect(screen.getByText('Pago retenido')).toBeVisible();
    expect(screen.queryByText('Payment held')).not.toBeInTheDocument();
  });

  it.each([
    ['data_released', 'Datos del comprador liberados'],
    ['transfer_in_progress', 'Cambio de titular en curso'],
    ['proof_submitted', 'Prueba del vendedor enviada'],
    ['in_dispute', 'Disputa abierta'],
    ['completed', 'Fondos liberados al vendedor'],
    ['refunded', 'Comprador reembolsado'],
    ['cancelled', 'Reserva cancelada'],
  ])('uses the local label for backend key %s', (key, label) => {
    render(<TrackingStep event={{ key, label: 'Backend text', completed_at: null }} />);

    expect(screen.getByText(label)).toBeVisible();
  });

  it('falls back to the backend label for an unknown key', () => {
    render(
      <TrackingStep
        event={{ key: 'seller_reminder', label: 'Recordatorio al vendedor', completed_at: null }}
      />,
    );

    expect(screen.getByText('Recordatorio al vendedor')).toBeVisible();
  });

  it('translates legacy typed events', () => {
    render(<TrackingStep event={{ type: 'dispute_resolved', at: '2026-07-19T19:17:16Z' }} />);

    expect(screen.getByText('Disputa resuelta')).toBeVisible();
    expect(screen.getByText('Paso completado')).toBeInTheDocument();
  });
});
