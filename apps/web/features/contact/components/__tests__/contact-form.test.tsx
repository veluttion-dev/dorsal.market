import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ContactForm } from '../contact-form.client';

const answer = (status: number) =>
  vi.fn().mockResolvedValue({ ok: status < 400, status } as Response);

async function write(message: string) {
  const user = userEvent.setup();
  render(<ContactForm />);
  await user.type(screen.getByLabelText('Mensaje'), message);
  await user.click(screen.getByRole('button', { name: 'Enviar' }));
}

describe('ContactForm', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('asks for a longer message without sending it', async () => {
    const fetchMock = answer(200);
    vi.stubGlobal('fetch', fetchMock);
    await write('corto');
    expect(screen.getByRole('alert')).toHaveTextContent('al menos 20');
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('confirms only when the message was accepted', async () => {
    vi.stubGlobal('fetch', answer(200));
    await write('Un mensaje suficientemente largo');
    expect(await screen.findByRole('status')).toHaveTextContent('Mensaje enviado.');
  });

  it('says so when it could not be sent', async () => {
    vi.stubGlobal('fetch', answer(500));
    await write('Un mensaje suficientemente largo');
    expect(await screen.findByRole('alert')).toHaveTextContent('No se pudo enviar');
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });
});
