import { ApiError } from '@dorsal/api-client';
import type { UserProfile } from '@dorsal/schemas';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ProfileForm } from '../profile-form.client';

const user: UserProfile = {
  id: '550e8400-e29b-41d4-a716-446655440001',
  email: 'ana@example.com',
  first_name: 'Ana',
  last_name: 'Runner',
  dni: '12345678Z',
  gender: 'female',
  age: 32,
  phone_number: '600000000',
  whatsapp_number: '600000000',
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
};

describe('ProfileForm', () => {
  it('keeps race-specific time and shirt size out of the profile', () => {
    render(<ProfileForm user={user} onSubmit={vi.fn()} />);

    expect(screen.queryByLabelText('Tiempo estimado')).not.toBeInTheDocument();
    expect(screen.queryByLabelText('Talla camiseta')).not.toBeInTheDocument();
    expect(screen.getByLabelText('Contacto de emergencia (opcional)')).toBeVisible();
    expect(screen.getByText(/lo que no marca «\(opcional\)» es obligatorio/i)).toBeVisible();
  });

  it('submits only changed fields as a PATCH payload', async () => {
    const onSubmit = vi.fn(async () => undefined);
    const actor = userEvent.setup();

    render(<ProfileForm user={user} onSubmit={onSubmit} />);

    await actor.clear(screen.getByLabelText('Nombre'));
    await actor.type(screen.getByLabelText('Nombre'), 'Maria');
    await actor.click(screen.getByRole('button', { name: 'Guardar perfil' }));

    await waitFor(() => expect(onSubmit).toHaveBeenCalledWith({ first_name: 'Maria' }));
  });

  it('submits the gender contract value while displaying its Spanish label', async () => {
    const onSubmit = vi.fn(async () => undefined);
    const actor = userEvent.setup();

    render(<ProfileForm user={user} onSubmit={onSubmit} />);

    await actor.click(screen.getByRole('combobox', { name: 'Género' }));
    await actor.click(await screen.findByRole('option', { name: 'Masculino' }));
    await actor.click(screen.getByRole('button', { name: 'Guardar perfil' }));

    await waitFor(() => expect(onSubmit).toHaveBeenCalledWith({ gender: 'male' }));
  });
  it('accepts a passport with its country', async () => {
    const onSubmit = vi.fn(async () => undefined);
    const actor = userEvent.setup();

    render(<ProfileForm user={user} onSubmit={onSubmit} />);

    await actor.selectOptions(screen.getByLabelText('Tipo de documento'), 'passport');
    await actor.selectOptions(screen.getByLabelText('País del pasaporte'), 'FR');
    await actor.type(screen.getByLabelText('Documento de identidad'), '12ab 34567');
    await actor.click(screen.getByRole('button', { name: 'Guardar perfil' }));

    await waitFor(() => expect(onSubmit).toHaveBeenCalledWith({ dni: 'FR:12AB34567' }));
  });

  it('shows a DNI validation error before submitting malformed values', async () => {
    const onSubmit = vi.fn(async () => undefined);
    const actor = userEvent.setup();

    render(<ProfileForm user={user} onSubmit={onSubmit} />);

    await actor.clear(screen.getByLabelText('Documento de identidad'));
    await actor.type(screen.getByLabelText('Documento de identidad'), '888888888L');
    await actor.click(screen.getByRole('button', { name: 'Guardar perfil' }));

    expect(
      await screen.findByText(
        'Revisa el documento: DNI (12345678Z), NIE (X1234567L) o pasaporte con su país',
      ),
    ).toBeVisible();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('shows a DNI validation error while editing without submitting', async () => {
    const onSubmit = vi.fn(async () => undefined);
    const actor = userEvent.setup();

    render(<ProfileForm user={user} onSubmit={onSubmit} />);

    await actor.clear(screen.getByLabelText('Documento de identidad'));
    await actor.type(screen.getByLabelText('Documento de identidad'), '888888888L');

    expect(
      await screen.findByText(
        'Revisa el documento: DNI (12345678Z), NIE (X1234567L) o pasaporte con su país',
      ),
    ).toBeVisible();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('shows field validation errors for values the backend would reject', async () => {
    const onSubmit = vi.fn(async () => undefined);
    const actor = userEvent.setup();
    const incompleteUser: UserProfile = {
      ...user,
      first_name: '',
      last_name: '',
      dni: '',
      gender: null,
      age: null,
    };

    render(<ProfileForm user={incompleteUser} onSubmit={onSubmit} />);

    fireEvent.change(screen.getByLabelText('Código postal'), { target: { value: '1'.repeat(21) } });
    fireEvent.change(screen.getByLabelText('Dirección'), { target: { value: 'a'.repeat(256) } });
    fireEvent.change(screen.getByLabelText('Contacto de emergencia (opcional)'), {
      target: { value: '1'.repeat(3) },
    });
    fireEvent.change(screen.getByLabelText('Club'), { target: { value: 'a'.repeat(121) } });
    fireEvent.change(screen.getByLabelText('Licencia federativa'), {
      target: { value: 'a'.repeat(121) },
    });
    fireEvent.change(screen.getByLabelText('Información médica'), {
      target: { value: 'a'.repeat(501) },
    });
    fireEvent.change(screen.getByLabelText('Información adicional'), {
      target: { value: 'a'.repeat(501) },
    });

    await actor.click(screen.getByRole('button', { name: 'Guardar perfil' }));

    expect(await screen.findByText('El nombre es obligatorio')).toBeVisible();
    expect(screen.getByText('Los apellidos son obligatorios')).toBeVisible();
    expect(screen.getByText('El documento de identidad es obligatorio')).toBeVisible();
    expect(screen.getByText('Selecciona un género')).toBeVisible();
    expect(screen.getByText('La edad es obligatoria')).toBeVisible();
    expect(screen.getByText('El código postal no puede superar 20 caracteres')).toBeVisible();
    expect(screen.getByText('La dirección no puede superar 255 caracteres')).toBeVisible();
    expect(screen.getByText(/Introduce un teléfono válido/)).toBeVisible();
    expect(screen.getByText('El club no puede superar 120 caracteres')).toBeVisible();
    expect(
      screen.getByText('La licencia federativa no puede superar 120 caracteres'),
    ).toBeVisible();
    expect(screen.getByText('La información médica no puede superar 500 caracteres')).toBeVisible();
    expect(
      screen.getByText('La información adicional no puede superar 500 caracteres'),
    ).toBeVisible();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it.each([
    ['8 digits', '60000000'],
    ['16 digits', '1234567890123456'],
  ])('rejects phone and emergency contact with %s', async (_label, value) => {
    const onSubmit = vi.fn(async () => undefined);
    const actor = userEvent.setup();
    render(<ProfileForm user={user} onSubmit={onSubmit} />);

    fireEvent.change(screen.getByLabelText('Teléfono'), { target: { value } });
    fireEvent.change(screen.getByLabelText('Contacto de emergencia (opcional)'), {
      target: { value },
    });
    await actor.click(screen.getByRole('button', { name: 'Guardar perfil' }));

    expect(
      await screen.findAllByText(
        'Introduce un teléfono válido: de 9 a 15 dígitos, por ejemplo +34 600 123 456',
      ),
    ).toHaveLength(2);
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('keeps only digits and adds the Spanish prefix by default', () => {
    render(<ProfileForm user={user} onSubmit={vi.fn()} />);
    const phone = screen.getByLabelText('Teléfono');

    fireEvent.change(phone, { target: { value: 'Pedro 600 12a' } });

    expect(phone).toHaveValue('60012');
    expect(screen.getAllByRole('combobox', { name: 'Código de país' })[0]).toHaveValue('ES');
  });

  it('shows the phone error on blur without submitting', async () => {
    const actor = userEvent.setup();
    render(<ProfileForm user={user} onSubmit={vi.fn()} />);

    await actor.clear(screen.getByLabelText('Teléfono'));
    await actor.type(screen.getByLabelText('Teléfono'), '600');
    await actor.tab();

    expect(await screen.findByText(/Introduce un teléfono válido/)).toBeVisible();
  });

  it('submits valid phones and clears an emptied emergency contact', async () => {
    const onSubmit = vi.fn(async () => undefined);
    const actor = userEvent.setup();
    render(<ProfileForm user={user} onSubmit={onSubmit} />);

    await actor.clear(screen.getByLabelText('Teléfono'));
    await actor.type(screen.getByLabelText('Teléfono'), '611222333');
    await actor.clear(screen.getByLabelText('Contacto de emergencia (opcional)'));
    await actor.click(screen.getByRole('button', { name: 'Guardar perfil' }));

    await waitFor(() =>
      expect(onSubmit).toHaveBeenCalledWith({
        phone_number: '+34611222333',
        emergency_contact: null,
      }),
    );
  });

  it('offers a numeric tel keyboard', () => {
    render(<ProfileForm user={user} onSubmit={vi.fn()} />);

    const phone = screen.getByLabelText('Teléfono');
    expect(phone).toHaveAttribute('type', 'tel');
    expect(phone).toHaveAttribute('inputmode', 'numeric');
  });

  it('re-enables saving after a rejected submission', async () => {
    const onSubmit = vi.fn(async () => {
      throw new Error('failed');
    });
    const actor = userEvent.setup();
    render(<ProfileForm user={user} onSubmit={onSubmit} />);

    await actor.click(screen.getByRole('button', { name: 'Guardar perfil' }));

    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'Guardar perfil' })).toBeEnabled(),
    );
  });

  it('shows backend detail when profile save is rejected', async () => {
    const onSubmit = vi.fn(async () => {
      throw new ApiError('HTTP 409', 409, { detail: 'DNI is already linked to another user' });
    });
    const actor = userEvent.setup();
    render(<ProfileForm user={user} onSubmit={onSubmit} />);

    await actor.click(screen.getByRole('button', { name: 'Guardar perfil' }));

    expect(await screen.findByText('DNI is already linked to another user')).toBeVisible();
  });
});
