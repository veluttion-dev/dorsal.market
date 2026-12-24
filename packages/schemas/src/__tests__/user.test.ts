import { describe, expect, it } from 'vitest';
import { PatchUserProfileInput, PublicUserProfile, UserProfile } from '../user';

describe('UserProfile', () => {
  it('parses the backend private profile contract', () => {
    const parsed = UserProfile.parse({
      id: '550e8400-e29b-41d4-a716-446655440001',
      email: 'ana@example.com',
      first_name: 'Ana',
      last_name: 'Runner',
      dni: '12345678Z',
      gender: 'female',
      age: 32,
      phone_number: '600000000',
      postal_code: '28001',
      address: 'Calle Mayor 1',
      estimated_time: '01:35:00',
      t_shirt_size: 'M',
      club: null,
      federation_license: null,
      medical_info: null,
      emergency_contact: '+34600999888',
      additional_info: null,
      profile_complete: true,
      runner_data_complete: true,
    });

    expect(parsed.runner_data_complete).toBe(true);
    expect(parsed.estimated_time).toBe('01:35:00');
    expect(parsed.whatsapp_number).toBeUndefined();
  });
});

describe('UserProfile.payouts_status', () => {
  const base = {
    id: '550e8400-e29b-41d4-a716-446655440001',
    email: 'ana@example.com',
    first_name: null,
    last_name: null,
    dni: null,
    gender: null,
    age: null,
    phone_number: null,
    postal_code: null,
    address: null,
    estimated_time: null,
    t_shirt_size: null,
    club: null,
    federation_license: null,
    medical_info: null,
    emergency_contact: null,
    additional_info: null,
    profile_complete: false,
    runner_data_complete: true,
  };

  it.each(['not_started', 'pending', 'enabled'] as const)('accepts %s', (payouts_status) => {
    expect(UserProfile.parse({ ...base, payouts_status }).payouts_status).toBe(payouts_status);
  });

  it('stays optional so a back without the field still parses', () => {
    expect(UserProfile.parse(base).payouts_status).toBeUndefined();
  });

  it('rejects an unknown status', () => {
    expect(() => UserProfile.parse({ ...base, payouts_status: 'ready' })).toThrow();
  });

  it('is not editable through the profile patch', () => {
    expect(PatchUserProfileInput.parse({ payouts_status: 'enabled' })).toEqual({});
  });
});

describe('PatchUserProfileInput', () => {
  it('accepts partial updates and explicit nulls', () => {
    expect(
      PatchUserProfileInput.parse({
        first_name: 'Ana',
        emergency_contact: '+34600999888',
      }),
    ).toEqual({
      first_name: 'Ana',
      emergency_contact: '+34600999888',
    });
  });

  it('strips race-specific fields from profile patches', () => {
    expect(
      PatchUserProfileInput.parse({
        first_name: 'Ana',
        estimated_time: '01:35:00',
        t_shirt_size: 'M',
      }),
    ).toEqual({ first_name: 'Ana' });
  });

  it.each([
    ['+34 600 123 456', '+34 600 123 456'],
    ['612345678', '612345678'],
    [' 612345678 ', '612345678'],
  ])('accepts and trims phone_number and emergency_contact %j', (input, expected) => {
    expect(PatchUserProfileInput.parse({ phone_number: input, emergency_contact: input })).toEqual({
      phone_number: expected,
      emergency_contact: expected,
    });
  });

  it.each(['', '   '])('turns a blank phone %j into null to clear it', (input) => {
    expect(PatchUserProfileInput.parse({ phone_number: input, emergency_contact: input })).toEqual({
      phone_number: null,
      emergency_contact: null,
    });
  });

  it('keeps explicit nulls and omits absent phones', () => {
    expect(PatchUserProfileInput.parse({ phone_number: null })).toEqual({ phone_number: null });
    expect('emergency_contact' in PatchUserProfileInput.parse({ first_name: 'Ana' })).toBe(false);
  });

  it.each(['61234567', '1234567890123456', '600  123 456', '600abc456', '600+123456'])(
    'rejects malformed phones %j on their own path',
    (input) => {
      const result = PatchUserProfileInput.safeParse({
        phone_number: input,
        emergency_contact: input,
      });

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues.map((issue) => issue.path.join('.')).sort()).toEqual([
          'emergency_contact',
          'phone_number',
        ]);
        expect(result.error.issues[0]?.message).toMatch(/de 9 a 15 dígitos/);
      }
    },
  );
});

describe('PublicUserProfile', () => {
  it('parses public profile fields without private identity data', () => {
    const parsed = PublicUserProfile.parse({
      id: '550e8400-e29b-41d4-a716-446655440001',
      full_name: 'Ana Runner',
      avg_rating_seller: '4.80',
      avg_rating_buyer: null,
      total_sales: 3,
      total_purchases: 1,
      profile_complete: true,
    });

    expect(parsed.avg_rating_seller).toBe(4.8);
    expect('dni' in parsed).toBe(false);
  });
});
