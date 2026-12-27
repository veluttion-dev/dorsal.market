import { ApiError } from '@dorsal/api-client';
import type { DisputeThread as DisputeThreadData } from '@dorsal/schemas';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DisputeThread, disputeStatusClass } from '../dispute-thread.client';

const TX_ID = '11111111-1111-4111-8111-111111111111';
const BUYER_ID = '22222222-2222-4222-8222-222222222222';
const SELLER_ID = '33333333-3333-4333-8333-333333333333';
const ADMIN_ID = '44444444-4444-4444-8444-444444444444';

function makeThread(overrides: Partial<DisputeThreadData> = {}): DisputeThreadData {
  return {
    dispute_id: '99999999-9999-4999-8999-999999999999',
    transaction_id: TX_ID,
    opened_by: BUYER_ID,
    reason: 'El vendedor no ha hecho el cambio de titular en la web de la carrera',
    status: 'open',
    resolution_notes: null,
    resolved_at: null,
    created_at: '2026-12-04T11:20:00Z',
    viewer_role: 'buyer',
    can_post: true,
    assigned_admin_id: null,
    assigned_admin_name: null,
    transaction: {
      transaction_id: TX_ID,
      status: 'IN_DISPUTE',
      amount_eur: '45.00',
      dorsal_id: '55555555-5555-4555-8555-555555555555',
      race_name: 'Maratón de Valencia',
      bib_number: '18234',
      buyer_id: BUYER_ID,
      buyer_name: 'Lucía Martín',
      seller_id: SELLER_ID,
      seller_name: 'Javier Gómez',
      transfer_proof_url: null,
      disputed_at: '2026-12-04T11:20:00Z',
    },
    messages: [
      {
        id: '66666666-6666-4666-8666-666666666666',
        author_id: SELLER_ID,
        author_role: 'seller',
        author_name: 'Javier Gómez',
        body: 'Hice el cambio el lunes, mira la captura.',
        created_at: '2026-12-04T12:00:00Z',
        images: [],
      },
      {
        id: '77777777-7777-4777-8777-777777777777',
        author_id: ADMIN_ID,
        author_role: 'admin',
        author_name: null,
        body: '¿Te ha llegado el email de la organización?',
        created_at: '2026-12-04T13:00:00Z',
        images: [],
      },
    ],
    ...overrides,
  };
}

function bubbles() {
  return within(screen.getByRole('list', { name: 'Mensajes de la disputa' })).getAllByRole(
    'listitem',
  );
}

describe('DisputeThread', () => {
  it('shows the status, the reason as first bubble and the messages in order', () => {
    render(<DisputeThread thread={makeThread()} />);

    expect(screen.getByRole('heading', { name: 'Estado de la disputa' })).toBeVisible();
    expect(screen.getByText('Abierta')).toBeVisible();
    const items = bubbles();
    expect(items).toHaveLength(3);
    expect(items[0]).toHaveTextContent('Motivo de la disputa');
    expect(items[0]).toHaveTextContent('El vendedor no ha hecho el cambio de titular');
    expect(items[1]).toHaveTextContent('Hice el cambio el lunes');
    expect(items[2]).toHaveTextContent('¿Te ha llegado el email');
  });

  it('labels authors from the viewer role: own messages as Tú and on the right', () => {
    render(<DisputeThread thread={makeThread()} />);

    const [reason, seller, admin] = bubbles();
    expect(reason).toHaveTextContent('Tú · Comprador');
    expect(reason).toHaveClass('justify-end');
    expect(seller).toHaveTextContent('Javier Gómez · Vendedor');
    expect(seller).toHaveClass('justify-start');
    expect(admin).toHaveTextContent('Administración · Administración');
  });

  it('uses viewerId over viewer_role to detect own messages', () => {
    render(<DisputeThread thread={makeThread({ viewer_role: 'admin' })} viewerId={SELLER_ID} />);

    const [reason, seller] = bubbles();
    expect(reason).toHaveTextContent('Lucía Martín · Comprador');
    expect(seller).toHaveTextContent('Tú · Vendedor');
  });

  it('attributes the reason to the seller when the seller opened the dispute', () => {
    render(<DisputeThread thread={makeThread({ opened_by: SELLER_ID, viewer_role: 'buyer' })} />);

    expect(bubbles()[0]).toHaveTextContent('Javier Gómez · Vendedor');
  });

  it('renders message dates as <time> with the ISO value', () => {
    const { container } = render(<DisputeThread thread={makeThread()} />);

    const times = [...container.querySelectorAll('time')].map((t) => t.getAttribute('datetime'));
    expect(times).toEqual(['2026-12-04T11:20:00Z', '2026-12-04T12:00:00Z', '2026-12-04T13:00:00Z']);
  });

  it('shows the empty hint without messages', () => {
    render(<DisputeThread thread={makeThread({ messages: [] })} />);

    expect(screen.getByText(/Aún no hay mensajes/)).toBeVisible();
  });

  it('shows a custom title, empty hint and anchor id', () => {
    const { container } = render(
      <DisputeThread
        thread={makeThread({ messages: [] })}
        title="Disputa con el comprador"
        emptyHint="Sin mensajes todavía"
        id="disputa"
      />,
    );

    expect(screen.getByRole('heading', { name: 'Disputa con el comprador' })).toBeVisible();
    expect(screen.getByText('Sin mensajes todavía')).toBeVisible();
    expect(container.querySelector('section')).toHaveAttribute('id', 'disputa');
  });

  it.each([
    ['admin_reviewing', 'En revisión por soporte'],
    ['resolved_seller', 'Resuelta a favor del vendedor'],
    ['resolved_buyer', 'Resuelta a favor del comprador'],
    ['auto_resolved', 'Cerrada automáticamente'],
  ] as const)('translates status %s', (status, label) => {
    render(<DisputeThread thread={makeThread({ status, can_post: false })} />);

    expect(screen.getByText(label)).toBeVisible();
  });

  it('shows resolution notes and closes the reply box once resolved', () => {
    const onPost = vi.fn();
    render(
      <DisputeThread
        thread={makeThread({
          status: 'resolved_buyer',
          can_post: false,
          resolution_notes: 'Reembolso íntegro: no hay prueba del cambio.',
          resolved_at: '2026-12-06T09:00:00Z',
        })}
        onPost={onPost}
      />,
    );

    expect(screen.getByText(/^Resolución/)).toBeVisible();
    expect(screen.getByText('Reembolso íntegro: no hay prueba del cambio.')).toBeVisible();
    expect(
      screen.getByText('La disputa está cerrada: ya no se pueden enviar mensajes.'),
    ).toBeVisible();
    expect(screen.queryByLabelText('Tu respuesta')).not.toBeInTheDocument();
    expect(screen.queryByText(/Aún no hay mensajes/)).not.toBeInTheDocument();
  });

  it('explains a resolution without notes', () => {
    render(<DisputeThread thread={makeThread({ status: 'auto_resolved', can_post: false })} />);

    expect(screen.getByText('La disputa se ha cerrado sin notas.')).toBeVisible();
  });

  it('is read only without onPost or when can_post is false', () => {
    const { unmount } = render(<DisputeThread thread={makeThread()} />);
    expect(screen.queryByLabelText('Tu respuesta')).not.toBeInTheDocument();
    expect(screen.getByText('No puedes escribir en esta disputa.')).toBeVisible();
    unmount();

    render(
      <DisputeThread
        thread={makeThread({ can_post: false })}
        onPost={vi.fn()}
        closedHint="Solo lectura"
      />,
    );
    expect(screen.queryByLabelText('Tu respuesta')).not.toBeInTheDocument();
    expect(screen.getByText('Solo lectura')).toBeVisible();
  });

  it('disables sending while empty and shows a 0/2000 counter', () => {
    render(<DisputeThread thread={makeThread()} onPost={vi.fn()} />);

    expect(screen.getByText('0/2000')).toBeVisible();
    expect(screen.getByText('Escribe un mensaje o adjunta una imagen para enviar.')).toBeVisible();
    expect(screen.getByRole('button', { name: 'Enviar mensaje' })).toBeDisabled();
  });

  it('blocks a reply over 2000 characters', () => {
    render(<DisputeThread thread={makeThread()} onPost={vi.fn()} />);

    fireEvent.change(screen.getByLabelText('Tu respuesta'), {
      target: { value: 'a'.repeat(2001) },
    });

    expect(screen.getByText('2001/2000')).toBeVisible();
    expect(screen.getByText('El mensaje admite como máximo 2000 caracteres.')).toBeVisible();
    expect(screen.getByRole('button', { name: 'Enviar mensaje' })).toBeDisabled();
    expect(screen.getByLabelText('Tu respuesta')).toHaveAttribute('aria-invalid', 'true');
  });

  it('accepts exactly 2000 characters', () => {
    render(<DisputeThread thread={makeThread()} onPost={vi.fn()} />);

    fireEvent.change(screen.getByLabelText('Tu respuesta'), {
      target: { value: 'a'.repeat(2000) },
    });

    expect(screen.getByRole('button', { name: 'Enviar mensaje' })).toBeEnabled();
  });

  it('posts the trimmed reply and clears the box', async () => {
    const onPost = vi.fn(async () => undefined);
    const user = userEvent.setup();
    render(<DisputeThread thread={makeThread()} onPost={onPost} />);

    await user.type(screen.getByLabelText('Tu respuesta'), '  Sí, me llegó ayer  ');
    await user.click(screen.getByRole('button', { name: 'Enviar mensaje' }));

    expect(onPost).toHaveBeenCalledWith({ body: 'Sí, me llegó ayer', image_keys: [] });
    await waitFor(() => expect(screen.getByLabelText('Tu respuesta')).toHaveValue(''));
  });

  it('shows the backend error under the box and keeps the text', async () => {
    const onPost = vi.fn(async () => {
      throw new ApiError('HTTP 409', 409, {
        detail: 'La disputa está cerrada y no admite mensajes',
      });
    });
    const user = userEvent.setup();
    render(<DisputeThread thread={makeThread()} onPost={onPost} />);

    await user.type(screen.getByLabelText('Tu respuesta'), 'Hola');
    await user.click(screen.getByRole('button', { name: 'Enviar mensaje' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'La disputa está cerrada y no admite mensajes',
    );
    expect(screen.getByLabelText('Tu respuesta')).toHaveValue('Hola');
    expect(screen.getByLabelText('Tu respuesta')).toHaveAttribute('aria-invalid', 'true');

    await user.type(screen.getByLabelText('Tu respuesta'), '!');
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('disables sending while posting', async () => {
    const user = userEvent.setup();
    render(<DisputeThread thread={makeThread()} onPost={vi.fn()} isPosting />);

    await user.type(screen.getByLabelText('Tu respuesta'), 'Hola');

    expect(screen.getByText('Enviando mensaje...')).toBeVisible();
    expect(screen.getByRole('button', { name: 'Enviar mensaje' })).toBeDisabled();
  });
});

describe('aviso de revisión por un admin', () => {
  it('muestra «Admin revisando la disputa» cuando está en revisión', () => {
    render(<DisputeThread thread={makeThread({ status: 'admin_reviewing' })} />);
    expect(screen.getByTestId('dispute-admin-reviewing')).toHaveTextContent(
      'Admin revisando la disputa',
    );
  });

  it('con la disputa abierta también indica que un admin la está revisando', () => {
    render(<DisputeThread thread={makeThread({ status: 'open' })} />);
    expect(screen.getByTestId('dispute-admin-reviewing')).toHaveTextContent(
      'Admin revisando la disputa',
    );
    expect(screen.queryByText(/esperando a un administrador/i)).not.toBeInTheDocument();
  });

  it('no muestra ningún aviso si la disputa está resuelta', () => {
    render(<DisputeThread thread={makeThread({ status: 'resolved_buyer', can_post: false })} />);
    expect(screen.queryByTestId('dispute-admin-reviewing')).not.toBeInTheDocument();
  });
});

describe('resultado de la disputa según quién mira', () => {
  it('en verde para el ganador', () => {
    render(
      <DisputeThread
        thread={makeThread({ status: 'resolved_buyer', can_post: false, viewer_role: 'buyer' })}
      />,
    );
    expect(screen.getByTestId('dispute-outcome-won')).toHaveTextContent('a tu favor');
  });

  it('en rojo para el perdedor', () => {
    render(
      <DisputeThread
        thread={makeThread({ status: 'resolved_buyer', can_post: false, viewer_role: 'seller' })}
      />,
    );
    expect(screen.getByTestId('dispute-outcome-lost')).toHaveTextContent('en tu contra');
  });

  it('sin resultado destacado para el admin', () => {
    render(
      <DisputeThread
        thread={makeThread({ status: 'resolved_seller', can_post: false, viewer_role: 'admin' })}
      />,
    );
    expect(screen.queryByTestId('dispute-outcome-won')).not.toBeInTheDocument();
    expect(screen.queryByTestId('dispute-outcome-lost')).not.toBeInTheDocument();
  });
});

function png(name: string, size?: number) {
  const file = new File(['png-bytes'], name, { type: 'image/png' });
  if (size !== undefined) Object.defineProperty(file, 'size', { value: size });
  return file;
}

function fileInput() {
  return screen.getByLabelText('Seleccionar imágenes para adjuntar') as HTMLInputElement;
}

function previews() {
  const list = screen.queryByRole('list', { name: 'Imágenes adjuntas' });
  return list ? within(list).getAllByRole('img') : [];
}

function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (reason: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

describe('DisputeThread images in the reply box', () => {
  const originalCreate = URL.createObjectURL;
  const originalRevoke = URL.revokeObjectURL;
  const revoke = vi.fn();

  beforeEach(() => {
    revoke.mockReset();
    URL.createObjectURL = vi.fn((file: Blob) => `blob:${(file as File).name}`);
    URL.revokeObjectURL = revoke;
  });

  afterEach(() => {
    URL.createObjectURL = originalCreate;
    URL.revokeObjectURL = originalRevoke;
  });

  function renderReply(
    props: {
      onPost?: (input: { body: string; image_keys: string[] }) => Promise<unknown>;
      onUploadImage?: (file: File) => Promise<string>;
    } = {},
  ) {
    const onPost = props.onPost ?? vi.fn(async () => undefined);
    const onUploadImage = props.onUploadImage ?? vi.fn(async (file: File) => `key-${file.name}`);
    const user = userEvent.setup({ applyAccept: false });
    const view = render(
      <DisputeThread thread={makeThread()} onPost={onPost} onUploadImage={onUploadImage} />,
    );
    return { ...view, user, onPost, onUploadImage };
  }

  it('does not offer attaching without onUploadImage', () => {
    render(<DisputeThread thread={makeThread()} onPost={vi.fn()} />);

    expect(screen.queryByRole('button', { name: 'Adjuntar imagen' })).not.toBeInTheDocument();
    expect(screen.queryByLabelText('Seleccionar imágenes para adjuntar')).not.toBeInTheDocument();
  });

  it('opens the file picker from «Adjuntar imagen» and accepts only the allowed types', async () => {
    const { user } = renderReply();
    const click = vi.spyOn(fileInput(), 'click');

    await user.click(screen.getByRole('button', { name: 'Adjuntar imagen' }));

    expect(click).toHaveBeenCalled();
    expect(fileInput()).toHaveAttribute('accept', 'image/png,image/jpeg,image/webp,image/gif');
    expect(screen.getByText(/0\/3 imágenes · PNG, JPEG, WEBP o GIF de hasta 3 MB/)).toBeVisible();
  });

  it('shows a preview per attached image and removes it with ×', async () => {
    const { user } = renderReply();

    await user.upload(fileInput(), [png('captura-web.png'), png('email-organizacion.png')]);

    expect(previews().map((img) => img.getAttribute('alt'))).toEqual([
      'Vista previa de captura-web.png',
      'Vista previa de email-organizacion.png',
    ]);
    expect(previews()[0]).toHaveAttribute('src', 'blob:captura-web.png');
    expect(screen.getByText(/^2\/3 imágenes/)).toBeVisible();

    await user.click(screen.getByRole('button', { name: 'Quitar captura-web.png' }));

    expect(previews().map((img) => img.getAttribute('alt'))).toEqual([
      'Vista previa de email-organizacion.png',
    ]);
    expect(revoke).toHaveBeenCalledWith('blob:captura-web.png');
  });

  it('rejects a file that is not PNG, JPEG, WEBP or GIF', async () => {
    const { user } = renderReply();

    await user.upload(
      fileInput(),
      new File(['%PDF'], 'justificante.pdf', { type: 'application/pdf' }),
    );

    expect(screen.getByRole('alert')).toHaveTextContent(
      '«justificante.pdf» no es una imagen admitida: usa PNG, JPEG, WEBP o GIF.',
    );
    expect(previews()).toHaveLength(0);
  });

  it('rejects an image over 3 MB and accepts exactly 3 MB', async () => {
    const { user } = renderReply();

    await user.upload(fileInput(), [
      png('enorme.png', 3 * 1024 * 1024 + 1),
      png('justa.png', 3 * 1024 * 1024),
    ]);

    expect(screen.getByRole('alert')).toHaveTextContent('«enorme.png» supera el máximo de 3 MB.');
    expect(previews().map((img) => img.getAttribute('alt'))).toEqual(['Vista previa de justa.png']);
  });

  it('keeps at most 3 images and disables attaching when full', async () => {
    const { user } = renderReply();

    await user.upload(fileInput(), [png('1.png'), png('2.png'), png('3.png'), png('4.png')]);

    expect(previews()).toHaveLength(3);
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Puedes adjuntar como máximo 3 imágenes por mensaje.',
    );
    expect(screen.getByRole('button', { name: 'Adjuntar imagen' })).toBeDisabled();
    expect(fileInput()).toBeDisabled();
  });

  it('clears the validation alert when an image is removed', async () => {
    const { user } = renderReply();
    await user.upload(fileInput(), [png('1.png'), png('2.png'), png('3.png'), png('4.png')]);

    await user.click(screen.getByRole('button', { name: 'Quitar 2.png' }));

    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Adjuntar imagen' })).toBeEnabled();
  });

  it('attaches an image pasted from the clipboard', async () => {
    renderReply();

    fireEvent.paste(screen.getByLabelText('Tu respuesta'), {
      clipboardData: {
        files: [png('pegada.png')],
        getData: () => '',
      },
    });

    expect(previews().map((img) => img.getAttribute('alt'))).toEqual([
      'Vista previa de pegada.png',
    ]);
  });

  it('enables sending with only an image and posts an empty body with the keys', async () => {
    const { user, onPost, onUploadImage } = renderReply();
    const send = screen.getByRole('button', { name: 'Enviar mensaje' });
    expect(send).toBeDisabled();

    await user.upload(fileInput(), [png('captura.png'), png('email.png')]);
    expect(send).toBeEnabled();
    await user.click(send);

    expect(onUploadImage).toHaveBeenCalledTimes(2);
    expect(onPost).toHaveBeenCalledWith({
      body: '',
      image_keys: ['key-captura.png', 'key-email.png'],
    });
    await waitFor(() => expect(previews()).toHaveLength(0));
    expect(revoke).toHaveBeenCalledWith('blob:captura.png');
    expect(revoke).toHaveBeenCalledWith('blob:email.png');
  });

  it('uploads the images in parallel, shows «Subiendo imágenes...» and then posts text and keys', async () => {
    const first = deferred<string>();
    const second = deferred<string>();
    const onUploadImage = vi
      .fn<(file: File) => Promise<string>>()
      .mockReturnValueOnce(first.promise)
      .mockReturnValueOnce(second.promise);
    const { user, onPost } = renderReply({ onUploadImage });

    await user.type(screen.getByLabelText('Tu respuesta'), '  Adjunto las capturas  ');
    await user.upload(fileInput(), [png('a.png'), png('b.png')]);
    await user.click(screen.getByRole('button', { name: 'Enviar mensaje' }));

    expect(onUploadImage).toHaveBeenCalledTimes(2);
    expect(screen.getByText('Subiendo imágenes...')).toBeVisible();
    expect(screen.getByRole('button', { name: 'Enviar mensaje' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Quitar a.png' })).toBeDisabled();
    expect(onPost).not.toHaveBeenCalled();

    second.resolve('disputes/k2');
    first.resolve('disputes/k1');

    await waitFor(() =>
      expect(onPost).toHaveBeenCalledWith({
        body: 'Adjunto las capturas',
        image_keys: ['disputes/k1', 'disputes/k2'],
      }),
    );
    await waitFor(() => expect(screen.getByLabelText('Tu respuesta')).toHaveValue(''));
  });

  it('keeps text and images when an upload fails and only retries the failed one', async () => {
    const onUploadImage = vi
      .fn<(file: File) => Promise<string>>()
      .mockResolvedValueOnce('disputes/ok')
      .mockRejectedValueOnce(
        new ApiError('HTTP 413', 413, { detail: 'La imagen supera el máximo de 3 MB' }),
      )
      .mockResolvedValueOnce('disputes/retry');
    const { user, onPost } = renderReply({ onUploadImage });

    await user.type(screen.getByLabelText('Tu respuesta'), 'Mira esto');
    await user.upload(fileInput(), [png('ok.png'), png('falla.png')]);
    await user.click(screen.getByRole('button', { name: 'Enviar mensaje' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'La imagen supera el máximo de 3 MB',
    );
    expect(onPost).not.toHaveBeenCalled();
    expect(screen.getByLabelText('Tu respuesta')).toHaveValue('Mira esto');
    expect(previews()).toHaveLength(2);
    expect(screen.getByRole('button', { name: 'Enviar mensaje' })).toBeEnabled();

    await user.click(screen.getByRole('button', { name: 'Enviar mensaje' }));

    expect(onUploadImage).toHaveBeenCalledTimes(3);
    expect(onUploadImage.mock.calls[2]?.[0].name).toBe('falla.png');
    await waitFor(() =>
      expect(onPost).toHaveBeenCalledWith({
        body: 'Mira esto',
        image_keys: ['disputes/ok', 'disputes/retry'],
      }),
    );
  });

  it('keeps text and images when posting fails and reuses the uploaded keys', async () => {
    const onPost = vi
      .fn<(input: { body: string; image_keys: string[] }) => Promise<unknown>>()
      .mockRejectedValueOnce(
        new ApiError('HTTP 409', 409, { detail: 'La disputa está cerrada y no admite mensajes' }),
      )
      .mockResolvedValueOnce(undefined);
    const { user, onUploadImage } = renderReply({ onPost });

    await user.type(screen.getByLabelText('Tu respuesta'), 'Hola');
    await user.upload(fileInput(), png('captura.png'));
    await user.click(screen.getByRole('button', { name: 'Enviar mensaje' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'La disputa está cerrada y no admite mensajes',
    );
    expect(screen.getByLabelText('Tu respuesta')).toHaveValue('Hola');
    expect(previews()).toHaveLength(1);
    expect(revoke).not.toHaveBeenCalled();

    await user.click(screen.getByRole('button', { name: 'Enviar mensaje' }));

    await waitFor(() => expect(onPost).toHaveBeenCalledTimes(2));
    expect(onUploadImage).toHaveBeenCalledTimes(1);
    expect(onPost).toHaveBeenLastCalledWith({ body: 'Hola', image_keys: ['key-captura.png'] });
  });

  it('revokes pending previews on unmount', async () => {
    const { user, unmount } = renderReply();
    await user.upload(fileInput(), png('pendiente.png'));

    unmount();

    expect(revoke).toHaveBeenCalledWith('blob:pendiente.png');
  });
});

describe('DisputeThread images in the bubbles', () => {
  const images = [
    { key: 'disputes/k1', url: 'https://cdn.dorsal.market/disputes/k1.png' },
    { key: 'disputes/k2', url: 'https://cdn.dorsal.market/disputes/k2.jpg' },
  ];

  it('renders clickable thumbnails that open the full image in a new tab', () => {
    const messages = makeThread().messages.map((message, index) =>
      index === 0 ? { ...message, images } : message,
    );
    render(<DisputeThread thread={makeThread({ messages })} />);

    const bubble = bubbles()[1] as HTMLElement;
    const links = within(bubble).getAllByRole('link');
    expect(links).toHaveLength(2);
    expect(links[0]).toHaveAttribute('href', images[0]?.url);
    expect(links[0]).toHaveAttribute('target', '_blank');
    expect(links[0]).toHaveAttribute('rel', 'noreferrer');
    const thumbs = within(bubble).getAllByRole('img');
    expect(thumbs[0]).toHaveAttribute('src', images[0]?.url);
    expect(thumbs[0]).toHaveAttribute(
      'alt',
      'Imagen 1 de 2 adjunta por Javier Gómez (se abre en una pestaña nueva)',
    );
    expect(thumbs[1]).toHaveAttribute('alt', expect.stringContaining('Imagen 2 de 2'));
    expect(within(bubbles()[2] as HTMLElement).queryByRole('img')).not.toBeInTheDocument();
    expect(bubbles()).toHaveLength(3);
  });

  it('shows an image-only message without an empty text paragraph and labels own images', () => {
    render(
      <DisputeThread
        thread={makeThread({
          messages: [
            {
              id: '88888888-8888-4888-8888-888888888888',
              author_id: BUYER_ID,
              author_role: 'buyer',
              author_name: 'Lucía Martín',
              body: '',
              created_at: '2026-12-04T14:00:00Z',
              images: [images[0] as { key: string; url: string }],
            },
          ],
        })}
      />,
    );

    const bubble = bubbles()[1] as HTMLElement;
    expect(within(bubble).getByRole('img')).toHaveAttribute(
      'alt',
      'Imagen 1 de 1 adjunta por Tú (se abre en una pestaña nueva)',
    );
    expect(bubble.querySelectorAll('p')).toHaveLength(1);
  });
});

describe('disputeStatusClass', () => {
  it('colours open, reviewing and closed disputes differently', () => {
    expect(disputeStatusClass('open')).toContain('border-coral');
    expect(disputeStatusClass('admin_reviewing')).toContain('olive');
    expect(disputeStatusClass('resolved_buyer')).toBe('bg-bg-elevated text-text-secondary');
    expect(disputeStatusClass('auto_resolved')).toBe('bg-bg-elevated text-text-secondary');
  });
});
