import { describe, expect, it } from 'vitest';
import { stripeAppearance } from '../stripe';

describe('stripeAppearance', () => {
  it('uses the light Stripe theme by default and the brand red', () => {
    expect(stripeAppearance(false)).toMatchObject({
      theme: 'stripe',
      variables: { colorPrimary: '#e63b2e' },
    });
  });

  it('switches to the night theme when the browser prefers dark', () => {
    expect(stripeAppearance(true)).toMatchObject({ theme: 'night' });
  });
});
