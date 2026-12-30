import type { UserProfile } from '@dorsal/schemas';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { BuyerDataNotice } from '../buyer-data-notice.client';

const completeProfile: UserProfile = {
  id: '11111111-1111-4111-8111-111111111111',
  email: 'buyer@example.com',
  first_name: 'Ana',
  last_name: 'Garcia',
  dni: '12345678Z',
  gender: 'female',
  age: 34,
  phone_number: '600000000',
  whatsapp_number: '600000000',
  postal_code: '28001',
  address: 'Calle Mayor 1',
  estimated_time: '01:45:00',
  t_shirt_size: 'M',
  club: null,
  federation_license: null,
  medical_info: null,
  emergency_contact: 'Pedro 600000001',
  additional_info: null,
  profile_complete: true,
  runner_data_complete: true,
};

describe('BuyerDataNotice', () => {
  it('says which buyer data the seller will see, medical data included', () => {
    render(<BuyerDataNotice isAuthenticated profile={completeProfile} />);

    expect(
      screen.getByText(/qué verá el vendedor.*documento de identidad.*datos médicos/i),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Revisar perfil/i })).toHaveAttribute(
      'href',
      '/perfil',
    );
  });

  it('asks anonymous users to sign in before paying', () => {
    render(<BuyerDataNotice isAuthenticated={false} />);

    expect(screen.getByText(/inicia sesión/i)).toBeInTheDocument();
  });

  it('does not block complete identity profiles on runner data', () => {
    render(
      <BuyerDataNotice
        isAuthenticated
        profile={{
          ...completeProfile,
          runner_data_complete: false,
          t_shirt_size: null,
          emergency_contact: null,
        }}
      />,
    );

    expect(screen.queryByText(/completa los datos pendientes/i)).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Revisar perfil/i })).toHaveAttribute(
      'href',
      '/perfil',
    );
  });
});
