import { ForbiddenError } from '@dorsal/api-client';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { toast } from 'sonner';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { PUBLISH_DRAFT_STORAGE_KEY } from '../../lib/publish-draft-storage';
import { PublishWizard } from '../publish-wizard.client';

const mocks = vi.hoisted(() => ({
  mutate: vi.fn(),
  push: vi.fn(),
}));

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: mocks.push }),
}));

vi.mock('@/features/users/hooks/use-public-profile', () => ({
  usePublicProfile: () => ({ data: undefined }),
}));

vi.mock('@/features/users/hooks/use-me', () => ({
  useMe: () => ({ data: undefined }),
}));

vi.mock('@/features/dorsals/hooks/use-my-dorsal', () => ({
  useUpdateDorsal: () => ({ mutate: vi.fn(), isPending: false }),
}));

vi.mock('sonner', () => ({
  toast: { error: vi.fn(), success: vi.fn() },
}));

vi.mock('@/features/dorsals/hooks/use-publish-dorsal', () => ({
  usePublishDorsal: () => ({ mutate: mocks.mutate, isPending: false }),
}));

vi.mock('@/components/form/photo-upload.client', () => ({
  PhotoUpload: ({ onChange }: { onChange: (url: string | null) => void }) => (
    <button type="button" onClick={() => onChange('https://example.com/photo.jpg')}>
      Seleccionar foto test
    </button>
  ),
}));

type User = ReturnType<typeof userEvent.setup>;

const openStep = (user: User, name: 'Foto' | 'Carrera' | 'Incluye' | 'Precio' | 'Contacto') =>
  user.click(screen.getByRole('button', { name }));

/** «Publicar dorsal» solo está en el último paso. */
async function publish(user: User) {
  await openStep(user, 'Contacto');
  await user.click(screen.getByRole('button', { name: 'Publicar dorsal' }));
}

async function fillPublishForm() {
  const user = userEvent.setup();

  await user.click(screen.getByRole('button', { name: 'Seleccionar foto test' }));
  await user.type(screen.getByLabelText('Nombre carrera'), 'E2E Race');
  await user.type(screen.getByLabelText(/Numero dorsal|Número dorsal/), '999');
  await user.type(screen.getByLabelText('Fecha'), '2027-06-01');
  await user.selectOptions(screen.getByLabelText('Provincia'), 'Madrid');
  await user.selectOptions(screen.getByLabelText('Ciudad'), 'Madrid, Madrid');
  await user.selectOptions(screen.getByLabelText('Distancia'), '10k');
  await user.type(screen.getByLabelText(/Precio/), '40');
  await user.type(screen.getByLabelText(/Telefono|Teléfono/), '600000000');
}

describe('PublishWizard', () => {
  beforeEach(() => {
    // Hoy = 12 de diciembre de 2026 (hora local): las fechas de los tests no caducan.
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(2026, 11, 12, 12, 0, 0));
    localStorage.clear();
    mocks.mutate.mockReset();
    mocks.push.mockReset();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('shows field-level errors for missing publish fields', async () => {
    const user = userEvent.setup();
    render(<PublishWizard />);

    await user.click(screen.getByRole('button', { name: 'Seleccionar foto test' }));
    await publish(user);

    expect(await screen.findByText('Introduce el nombre de la carrera')).toBeInTheDocument();
    expect(mocks.mutate).not.toHaveBeenCalled();
  });

  it('does not render seller-selected payment method controls', () => {
    render(<PublishWizard />);

    expect(screen.getByText(/comprador paga con stripe/i)).toBeInTheDocument();
  });

  it('shows required publish field errors after touching fields without submitting', async () => {
    const user = userEvent.setup();
    render(<PublishWizard />);

    await user.click(screen.getByLabelText('Nombre carrera'));
    await user.tab();

    expect(await screen.findByText('Introduce el nombre de la carrera')).toBeInTheDocument();
    expect(mocks.mutate).not.toHaveBeenCalled();
  });

  it('publishes with publish=true after a failed draft attempt', async () => {
    const user = userEvent.setup();
    render(<PublishWizard />);

    await user.click(screen.getByRole('button', { name: 'Guardar borrador' }));
    await fillPublishForm();
    await publish(user);

    await waitFor(() =>
      expect(mocks.mutate).toHaveBeenCalledWith(
        expect.objectContaining({
          publish: true,
          bib_number: '999',
          race_date: '2027-06-01',
          location: 'Madrid, Madrid',
          contact: expect.objectContaining({ phone: '+34600000000', email: null }),
        }),
        expect.any(Object),
      ),
    );
  });

  it('restores draft fields after navigating away and back', async () => {
    const user = userEvent.setup();
    const { unmount } = render(<PublishWizard />);

    await user.type(screen.getByLabelText('Nombre carrera'), 'Carrera guardada');
    await user.type(screen.getByLabelText(/Precio/), '35');
    unmount();

    render(<PublishWizard />);

    expect(screen.getByLabelText('Nombre carrera')).toHaveValue('Carrera guardada');
    expect(screen.getByLabelText(/Precio/)).toHaveValue(35);
  });

  it('does not hydrate a signed-in user with another account legacy draft', () => {
    localStorage.setItem(
      PUBLISH_DRAFT_STORAGE_KEY,
      JSON.stringify({ publish: true, race_name: 'Carrera de otra cuenta' }),
    );

    render(<PublishWizard draftOwnerId="seller-current" />);

    expect(screen.getByLabelText('Nombre carrera')).toHaveValue('');
  });

  it('submits configurable buyer requirements', async () => {
    const user = userEvent.setup();
    render(<PublishWizard />);
    await fillPublishForm();

    await openStep(user, 'Incluye');
    await user.click(screen.getByRole('checkbox', { name: 'Solicitar tiempo estimado' }));
    await user.click(screen.getByRole('checkbox', { name: 'Solicitar contacto de emergencia' }));
    await publish(user);

    await waitFor(() =>
      expect(mocks.mutate).toHaveBeenCalledWith(
        expect.objectContaining({
          purchase_requirements: expect.objectContaining({
            requires_estimated_time: true,
            requires_emergency_contact: true,
          }),
        }),
        expect.any(Object),
      ),
    );
  });

  it('disables buyer shirt-size requests when the listing has a fixed size', async () => {
    const user = userEvent.setup();
    render(<PublishWizard />);

    await openStep(user, 'Incluye');
    await user.click(screen.getByRole('checkbox', { name: 'Camiseta' }));
    await user.selectOptions(screen.getByLabelText('Talla incluida'), 'M');

    expect(screen.getByRole('checkbox', { name: 'Solicitar talla al comprador' })).toBeDisabled();
  });

  it('guides the seller to configure payouts when publish is forbidden by onboarding', async () => {
    const user = userEvent.setup();
    mocks.mutate.mockImplementation((_payload, options) => {
      options.onError(
        new ForbiddenError({
          detail: 'Seller must complete onboarding before publishing a dorsal.',
        }),
      );
    });
    render(<PublishWizard />);

    await fillPublishForm();
    await publish(user);

    await waitFor(() =>
      expect(toast.error).toHaveBeenCalledWith(
        expect.stringMatching(/configura tus cobros/i),
        expect.objectContaining({
          action: expect.objectContaining({ label: 'Configurar cobros' }),
        }),
      ),
    );
  });

  it('keeps only digits in the bib number', async () => {
    const user = userEvent.setup();
    render(<PublishWizard />);
    const bib = screen.getByLabelText(/Número dorsal/);

    await user.type(bib, 'a1b2c3');

    expect(bib).toHaveValue('123');
    expect(bib).toHaveAttribute('inputmode', 'numeric');
    expect(bib).toHaveAttribute('maxlength', '10');
  });

  it('leaves time to change the holder before the race', () => {
    render(<PublishWizard />);

    expect(screen.getByLabelText('Fecha')).toHaveAttribute('min', '2026-12-15');
  });

  // happy-dom vacía un `type="date"` con valor menor que `min` (un navegador no), así que
  // la fecha pasada se escribe con el reloj atrasado y se valida con el de hoy.
  it('rejects a past race date when publishing', async () => {
    vi.setSystemTime(new Date(2026, 11, 1, 12, 0, 0));
    const user = userEvent.setup();
    render(<PublishWizard />);
    await fillPublishForm();
    const date = screen.getByLabelText('Fecha');
    await user.clear(date);
    await user.type(date, '2026-12-11');
    expect(date).toHaveValue('2026-12-11');

    vi.setSystemTime(new Date(2026, 11, 12, 12, 0, 0));
    await publish(user);

    expect(
      await screen.findByText('La carrera tiene que ser dentro de al menos 3 días'),
    ).toBeInTheDocument();
    expect(mocks.mutate).not.toHaveBeenCalled();
  });

  it('accepts a race three days away when publishing', async () => {
    const user = userEvent.setup();
    render(<PublishWizard />);
    await fillPublishForm();
    const date = screen.getByLabelText('Fecha');

    await user.clear(date);
    await user.type(date, '2026-12-15');
    await publish(user);

    await waitFor(() =>
      expect(mocks.mutate).toHaveBeenCalledWith(
        expect.objectContaining({ publish: true, race_date: '2026-12-15' }),
        expect.any(Object),
      ),
    );
  });

  it('does not save a draft with a past race date', async () => {
    vi.setSystemTime(new Date(2026, 3, 1, 12, 0, 0));
    const user = userEvent.setup();
    render(<PublishWizard />);
    await user.click(screen.getByRole('button', { name: 'Seleccionar foto test' }));
    await user.type(screen.getByLabelText('Fecha'), '2026-04-26');
    vi.setSystemTime(new Date(2026, 11, 12, 12, 0, 0));

    await user.click(screen.getByRole('button', { name: 'Guardar borrador' }));

    expect(
      await screen.findByText('La carrera tiene que ser dentro de al menos 3 días'),
    ).toBeInTheDocument();
    expect(mocks.mutate).not.toHaveBeenCalled();
  });

  it('enables the city only after choosing a province and lists its cities', async () => {
    const user = userEvent.setup();
    render(<PublishWizard />);
    await openStep(user, 'Carrera');
    const city = screen.getByLabelText('Ciudad');

    expect(city).toBeDisabled();
    expect(screen.getByRole('option', { name: 'Selecciona primero la provincia' })).toBeVisible();

    await user.selectOptions(screen.getByLabelText('Provincia'), 'Gipuzkoa');

    expect(city).toBeEnabled();
    expect(screen.getByRole('option', { name: 'Donostia-San Sebastián' })).toHaveValue(
      'Donostia-San Sebastián, Gipuzkoa',
    );
    expect(screen.queryByRole('option', { name: 'Móstoles' })).not.toBeInTheDocument();
  });

  it('clears the city when the province changes', async () => {
    const user = userEvent.setup();
    render(<PublishWizard />);
    await user.selectOptions(screen.getByLabelText('Provincia'), 'Madrid');
    await user.selectOptions(screen.getByLabelText('Ciudad'), 'Móstoles, Madrid');

    await user.selectOptions(screen.getByLabelText('Provincia'), 'Valencia');

    expect(screen.getByLabelText('Ciudad')).toHaveValue('');
  });

  it('asks for province and city when publishing without location', async () => {
    const user = userEvent.setup();
    render(<PublishWizard />);
    await fillPublishForm();
    await user.selectOptions(screen.getByLabelText('Provincia'), 'Valencia');

    await publish(user);

    expect(
      await screen.findByText('Selecciona la provincia y la ciudad de la carrera'),
    ).toBeInTheDocument();
    expect(mocks.mutate).not.toHaveBeenCalled();
  });

  it('restores province and city from a draft saved as "Ciudad, Provincia"', () => {
    localStorage.setItem(
      PUBLISH_DRAFT_STORAGE_KEY,
      JSON.stringify({ race_name: 'Behobia', location: 'Irun, Gipuzkoa' }),
    );

    render(<PublishWizard />);

    expect(screen.getByLabelText('Provincia')).toHaveValue('Gipuzkoa');
    expect(screen.getByLabelText('Ciudad')).toHaveValue('Irun, Gipuzkoa');
  });

  it('empties a legacy draft location written as free text', () => {
    localStorage.setItem(
      PUBLISH_DRAFT_STORAGE_KEY,
      JSON.stringify({ race_name: 'Carrera antigua', location: 'Madrid' }),
    );

    render(<PublishWizard />);

    expect(screen.getByLabelText('Nombre carrera')).toHaveValue('Carrera antigua');
    expect(screen.getByLabelText('Provincia')).toHaveValue('');
    expect(screen.getByLabelText('Ciudad')).toHaveValue('');
    expect(screen.getByLabelText('Ciudad')).toBeDisabled();
  });

  it('shows the phone format message for a malformed contact phone', async () => {
    const user = userEvent.setup();
    render(<PublishWizard />);
    await fillPublishForm();
    const phone = screen.getByLabelText('Teléfono');

    await user.clear(phone);
    await user.type(phone, '600 12');
    expect(phone).toHaveValue('60012');
    await publish(user);

    expect(
      await screen.findByText(
        'Introduce un teléfono válido: de 9 a 15 dígitos, por ejemplo +34 600 123 456',
      ),
    ).toBeInTheDocument();
    expect(mocks.mutate).not.toHaveBeenCalled();
  });

  it('does not leave a step with errors and says the photo is missing', async () => {
    const user = userEvent.setup();
    render(<PublishWizard />);

    await user.click(screen.getByRole('button', { name: 'Siguiente' }));

    expect(await screen.findByText('Sube una foto del dorsal para continuar.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Foto' })).toHaveAttribute('aria-current', 'step');
  });

  it('goes back to the step with the error when publishing', async () => {
    const user = userEvent.setup();
    render(<PublishWizard />);

    await publish(user);

    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'Foto' })).toHaveAttribute('aria-current', 'step'),
    );
    expect(mocks.mutate).not.toHaveBeenCalled();
  });
});
