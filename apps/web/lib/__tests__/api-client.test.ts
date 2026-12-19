import { describe, expect, it } from 'vitest';
import { resolveBrowserBaseUrl } from '../api-client';

const tunnel = { hostname: 'abc.trycloudflare.com', origin: 'https://abc.trycloudflare.com' };

describe('resolveBrowserBaseUrl', () => {
  it('keeps the configured URL on the server and on localhost', () => {
    expect(resolveBrowserBaseUrl('http://localhost:8000')).toBe('http://localhost:8000');
    expect(
      resolveBrowserBaseUrl('http://localhost:8000', {
        hostname: 'localhost',
        origin: 'http://localhost:3000',
      }),
    ).toBe('http://localhost:8000');
  });

  it('goes through the /backend-api proxy when a loopback back is opened from another origin', () => {
    expect(resolveBrowserBaseUrl('http://localhost:8000', tunnel)).toBe(
      'https://abc.trycloudflare.com/backend-api',
    );
    expect(resolveBrowserBaseUrl('http://127.0.0.1:8000', tunnel)).toBe(
      'https://abc.trycloudflare.com/backend-api',
    );
  });

  it('leaves a real back untouched', () => {
    expect(resolveBrowserBaseUrl('https://api.kmbio.example', tunnel)).toBe(
      'https://api.kmbio.example',
    );
  });
});
