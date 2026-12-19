import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { SharePublishedDialog } from '../share-published.client';

const dorsal = { id: 'abc', race: 'Maratón Valencia', distance: '42K', price: '45 €' };

describe('SharePublishedDialog', () => {
  it('stays closed until a dorsal has been published', () => {
    render(<SharePublishedDialog dorsal={null} onClose={() => undefined} />);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('invites the seller to share with every network', () => {
    render(<SharePublishedDialog dorsal={dorsal} onClose={() => undefined} />);
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText('¡Compártelo!')).toBeInTheDocument();
    for (const network of ['WhatsApp', 'Facebook', 'X', 'Telegram', 'TikTok']) {
      expect(screen.getByText(network)).toBeInTheDocument();
    }
    expect(screen.getByText('Instagram Stories')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Copiar enlace' })).toBeInTheDocument();
  });

  it('shares text and link with the race of the published dorsal', () => {
    render(<SharePublishedDialog dorsal={dorsal} onClose={() => undefined} />);
    const whatsapp = screen.getByText('WhatsApp').closest('a');
    const shared = decodeURIComponent(whatsapp?.getAttribute('href') ?? '');
    expect(shared).toContain('Maratón Valencia');
    expect(shared).toContain('/dorsales/abc');
  });

  it('closes through the skip button', () => {
    const onClose = vi.fn();
    render(<SharePublishedDialog dorsal={dorsal} onClose={onClose} />);
    fireEvent.click(screen.getByRole('button', { name: 'Ahora no, ver mi dorsal' }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
