import { isAdminAllowedPath, isProtectedPath } from '@/auth.config';
import { describe, expect, it } from 'vitest';

describe('isProtectedPath', () => {
  it('keeps dorsal browsing public', () => {
    expect(isProtectedPath('/dorsales')).toBe(false);
    expect(isProtectedPath('/dorsales/550e8400-e29b-41d4-a716-446655440010')).toBe(false);
  });

  it('protects private purchase, selling and profile workflows', () => {
    expect(isProtectedPath('/compra/checkout/550e8400-e29b-41d4-a716-446655440010')).toBe(true);
    expect(isProtectedPath('/perfil')).toBe(true);
    expect(isProtectedPath('/perfil/completar')).toBe(true);
    expect(isProtectedPath('/perfil/cartera')).toBe(true);
    expect(isProtectedPath('/vender')).toBe(true);
    expect(isProtectedPath('/vender/onboarding')).toBe(true);
  });
});

describe('isAdminAllowedPath', () => {
  it('keeps an admin inside the panel, plus sign-in, the API routes and files', () => {
    for (const path of [
      '/admin',
      '/admin/disputas/1',
      '/login',
      '/api/account/logout',
      '/icon.svg',
    ]) {
      expect(isAdminAllowedPath(path)).toBe(true);
    }
  });

  it('closes the marketplace to an admin', () => {
    for (const path of [
      '/',
      '/dorsales',
      '/vender',
      '/perfil/disputas',
      '/compra/1',
      '/administrar',
    ]) {
      expect(isAdminAllowedPath(path)).toBe(false);
    }
  });
});
