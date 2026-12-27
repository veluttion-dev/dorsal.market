import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { PhotoUpload } from '../photo-upload.client';

const mocks = vi.hoisted(() => ({
  mutate: vi.fn(),
  toastError: vi.fn(),
}));

// jsdom no tiene canvas: el editor se sustituye por sus dos botones.
vi.mock('@/components/form/photo-editor.client', () => ({
  PhotoEditor: ({
    file,
    onConfirm,
    onCancel,
  }: { file: File; onConfirm: (file: File) => void; onCancel: () => void }) => (
    <div>
      <button type="button" onClick={() => onConfirm(file)}>
        Usar foto
      </button>
      <button type="button" onClick={onCancel}>
        Cancelar
      </button>
    </div>
  ),
}));

vi.mock('sonner', () => ({
  toast: { error: mocks.toastError },
}));

const MAX_PHOTO_BYTES = 4 * 1024 * 1024;
const REJECTED_MESSAGE = 'La foto debe ser PNG, JPG o WEBP de hasta 4 MB';

function makeFile(name: string, type: string, size: number) {
  const file = new File(['x'], name, { type });
  Object.defineProperty(file, 'size', { value: size });
  return file;
}

function getDropInput() {
  return screen.getByLabelText('Arrastra una foto o haz clic', { selector: 'input' });
}

vi.mock('@/features/dorsals/hooks/use-presign-photo', () => ({
  usePresignPhoto: () => ({
    mutate: mocks.mutate,
    isPending: false,
    isError: false,
  }),
}));

describe('PhotoUpload', () => {
  beforeEach(() => {
    mocks.mutate.mockReset();
    mocks.toastError.mockReset();
  });

  it('lets users replace an already selected image', async () => {
    mocks.mutate.mockImplementation((_file, options) => {
      options.onSuccess({
        finalUrl: 'https://example.com/replacement.jpg',
        previewUrl: 'blob:replacement-preview',
      });
    });
    const onChange = vi.fn();
    const user = userEvent.setup();

    render(<PhotoUpload value="https://example.com/current.jpg" onChange={onChange} />);

    const changeInput = screen.getByLabelText('Cambiar foto', { selector: 'input' });
    expect(screen.getByRole('button', { name: 'Cambiar foto' })).toBeInTheDocument();
    expect(changeInput.closest('label')).toBeNull();

    const file = new File(['replacement'], 'replacement.jpg', { type: 'image/jpeg' });
    await user.upload(changeInput, file);
    await user.click(await screen.findByRole('button', { name: 'Usar foto' }));

    await waitFor(() =>
      expect(onChange).toHaveBeenCalledWith('https://example.com/replacement.jpg'),
    );
    expect(screen.getByAltText('Vista previa del dorsal')).toHaveAttribute(
      'src',
      'blob:replacement-preview',
    );
  });

  it.each([
    ['dorsal-madrid.jpg', 'image/jpeg'],
    ['dorsal-madrid.jpeg', 'image/jpeg'],
    ['dorsal-madrid.png', 'image/png'],
    ['dorsal-madrid.webp', 'image/webp'],
  ])('uploads %s (%s)', async (name, type) => {
    const onChange = vi.fn();
    // applyAccept: false hands every file to react-dropzone, which does the filtering.
    const user = userEvent.setup({ applyAccept: false });
    render(<PhotoUpload value={null} onChange={onChange} />);

    const file = makeFile(name, type, 2 * 1024 * 1024);
    await user.upload(getDropInput(), file);
    await user.click(await screen.findByRole('button', { name: 'Usar foto' }));

    await waitFor(() => expect(mocks.mutate).toHaveBeenCalledWith(file, expect.any(Object)));
    expect(mocks.toastError).not.toHaveBeenCalled();
  });

  it('accepts a photo of exactly 4 MiB', async () => {
    const user = userEvent.setup({ applyAccept: false });
    render(<PhotoUpload value={null} onChange={vi.fn()} />);

    const file = makeFile('dorsal-limite.jpg', 'image/jpeg', MAX_PHOTO_BYTES);
    await user.upload(getDropInput(), file);
    await user.click(await screen.findByRole('button', { name: 'Usar foto' }));

    await waitFor(() => expect(mocks.mutate).toHaveBeenCalledWith(file, expect.any(Object)));
    expect(mocks.toastError).not.toHaveBeenCalled();
  });

  it.each([
    ['one byte over 4 MiB', makeFile('dorsal-grande.jpg', 'image/jpeg', MAX_PHOTO_BYTES + 1)],
    ['a 5 MB png', makeFile('dorsal-grande.png', 'image/png', 5 * 1024 * 1024)],
    ['a gif', makeFile('dorsal.gif', 'image/gif', 300 * 1024)],
    ['a heic photo', makeFile('IMG_0042.HEIC', 'image/heic', 1024 * 1024)],
    ['a pdf', makeFile('inscripcion.pdf', 'application/pdf', 120 * 1024)],
  ])('rejects %s with a toast and does not upload it', async (_label, file) => {
    const onChange = vi.fn();
    const user = userEvent.setup({ applyAccept: false });
    render(<PhotoUpload value={null} onChange={onChange} />);

    await user.upload(getDropInput(), file);

    await waitFor(() => expect(mocks.toastError).toHaveBeenCalledWith(REJECTED_MESSAGE));
    expect(mocks.mutate).not.toHaveBeenCalled();
    expect(onChange).not.toHaveBeenCalled();
  });

  it('does not upload anything when the framing is cancelled', async () => {
    const user = userEvent.setup();
    render(<PhotoUpload value={null} onChange={vi.fn()} />);

    await user.upload(getDropInput(), makeFile('dorsal.jpg', 'image/jpeg', 1024));
    await user.click(await screen.findByRole('button', { name: 'Cancelar' }));

    expect(mocks.mutate).not.toHaveBeenCalled();
  });

  it('keeps the current photo when a replacement is rejected', async () => {
    const onChange = vi.fn();
    const user = userEvent.setup({ applyAccept: false });
    render(<PhotoUpload value="https://example.com/current.jpg" onChange={onChange} />);

    const changeInput = screen.getByLabelText('Cambiar foto', { selector: 'input' });
    await user.upload(changeInput, makeFile('animado.gif', 'image/gif', 200 * 1024));

    await waitFor(() => expect(mocks.toastError).toHaveBeenCalledWith(REJECTED_MESSAGE));
    expect(mocks.mutate).not.toHaveBeenCalled();
    expect(onChange).not.toHaveBeenCalled();
    expect(screen.getByAltText('Vista previa del dorsal')).toHaveAttribute(
      'src',
      'https://example.com/current.jpg',
    );
  });
});
