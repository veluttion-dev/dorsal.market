import { ApiError } from '@dorsal/api-client';
import type { DisputeThread as DisputeThreadData } from '@dorsal/schemas';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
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
      },
      {
        id: '77777777-7777-4777-8777-777777777777',
        author_id: ADMIN_ID,
        author_role: 'admin',
        author_name: null,
        body: '¿Te ha llegado el email de la organización?',
        created_at: '2026-12-04T13:00:00Z',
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

  it('disables sending while empty and shows a 0/1–2000 counter', () => {
    render(<DisputeThread thread={makeThread()} onPost={vi.fn()} />);

    expect(screen.getByText('0/1–2000')).toBeVisible();
    expect(screen.getByText('Escribe al menos 1 carácter para enviar el mensaje.')).toBeVisible();
    expect(screen.getByRole('button', { name: 'Enviar mensaje' })).toBeDisabled();
  });

  it('blocks a reply over 2000 characters', () => {
    render(<DisputeThread thread={makeThread()} onPost={vi.fn()} />);

    fireEvent.change(screen.getByLabelText('Tu respuesta'), {
      target: { value: 'a'.repeat(2001) },
    });

    expect(screen.getByText('2001/1–2000')).toBeVisible();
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

    expect(onPost).toHaveBeenCalledWith('Sí, me llegó ayer');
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

describe('disputeStatusClass', () => {
  it('colours open, reviewing and closed disputes differently', () => {
    expect(disputeStatusClass('open')).toContain('amber');
    expect(disputeStatusClass('admin_reviewing')).toContain('blue');
    expect(disputeStatusClass('resolved_buyer')).toBe('bg-bg-elevated text-text-secondary');
    expect(disputeStatusClass('auto_resolved')).toBe('bg-bg-elevated text-text-secondary');
  });
});
