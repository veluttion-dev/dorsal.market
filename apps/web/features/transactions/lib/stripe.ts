import { type Appearance, type Stripe, loadStripe } from '@stripe/stripe-js';

let promise: Promise<Stripe | null> | null = null;

export function getStripe(): Promise<Stripe | null> {
  if (!promise) {
    const key = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY;
    promise = key ? loadStripe(key) : Promise.resolve(null);
  }

  return promise;
}

/**
 * Aspecto del formulario de pago de Stripe: sigue el tema del navegador (como el resto de la web)
 * y usa el rojo de la marca. Stripe pinta el formulario en un iframe, así que no hereda nuestras
 * variables CSS y hay que pasárselo aquí.
 */
export function stripeAppearance(prefersDark: boolean): Appearance {
  return {
    theme: prefersDark ? 'night' : 'stripe',
    variables: { colorPrimary: '#e63b2e', colorDanger: prefersDark ? '#f87171' : '#b3261e' },
  };
}

export function browserPrefersDark(): boolean {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-color-scheme: dark)').matches === true
  );
}
