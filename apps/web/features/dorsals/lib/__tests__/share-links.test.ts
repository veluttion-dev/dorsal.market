import { describe, expect, it } from 'vitest';
import { buildShareLinks } from '../share-links';

const content = {
  url: 'https://kmbio.example/dorsales/abc-123',
  text: 'Se vende dorsal para Maratón de Valencia (42K) por 35,00 €',
  title: 'Maratón de Valencia',
};

describe('buildShareLinks', () => {
  const links = buildShareLinks(content);

  it('puts text and link in a single WhatsApp message', () => {
    const shared = new URL(links.whatsapp);
    expect(shared.origin).toBe('https://wa.me');
    expect(shared.searchParams.get('text')).toBe(`${content.text} ${content.url}`);
  });

  it('shares only the link on Facebook (it reads the Open Graph of the page)', () => {
    expect(new URL(links.facebook).searchParams.get('u')).toBe(content.url);
  });

  it('sends text and link separately to X and Telegram', () => {
    for (const link of [links.x, links.telegram]) {
      const shared = new URL(link);
      expect(shared.searchParams.get('url')).toBe(content.url);
      expect(shared.searchParams.get('text')).toBe(content.text);
    }
    expect(links.x.startsWith('https://x.com/intent/post?')).toBe(true);
  });

  it('encodes accents, symbols and line breaks in the email', () => {
    expect(links.email).not.toMatch(/[ €ó]/);
    const body = decodeURIComponent(links.email.split('body=')[1] ?? '');
    expect(body).toBe(`${content.text}\n\n${content.url}`);
  });
});
