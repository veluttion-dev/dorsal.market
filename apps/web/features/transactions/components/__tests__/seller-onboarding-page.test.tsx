import SellerOnboardingPage from '@/app/(app)/vender/onboarding/page';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  status: null as string | null,
  payouts: 'not_started' as 'not_started' | 'pending' | 'enabled' | undefined,
  mutateAsync: vi.fn(),
  isPending: false,
}));

vi.mock('next-auth/react', () => ({
  useSession: () => ({ data: { user: { id: 'user-1' } } }),
}));
vi.mock('next/navigation', () => ({
  useSearchParams: () => new URLSearchParams(mocks.status ? { status: mocks.status } : {}),
}));
vi.mock('@/features/users/hooks/use-me', () => ({
  useMe: () => ({
    isLoading: false,
    data: { id: 'user-1', ...(mocks.payouts ? { payouts_status: mocks.payouts } : {}) },
  }),
}));
vi.mock('@/features/transactions/hooks/use-onboard-seller', () => ({
  useOnboardSeller: () => ({ mutateAsync: mocks.mutateAsync, isPending: mocks.isPending }),
}));
vi.mock('@/features/transactions/hooks/use-transaction-error', () => ({
  useTransactionError: () => () => 'error',
}));
vi.mock('@/features/transactions/lib/environment', () => ({ isTransactionsMocked: () => false }));
vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

function renderPage() {
  const client = new QueryClient();
  const invalidate = vi.spyOn(client, 'invalidateQueries');
  render(
    <QueryClientProvider client={client}>
      <SellerOnboardingPage />
    </QueryClientProvider>,
  );
  return { invalidate };
}

describe('SellerOnboardingPage', () => {
  beforeEach(() => {
    mocks.status = null;
    mocks.payouts = 'not_started';
    mocks.isPending = false;
    mocks.mutateAsync.mockReset();
  });

  it('offers to start the setup when the seller has not begun', () => {
    renderPage();

    expect(screen.getByText('Pendiente de configurar')).toBeVisible();
    expect(screen.getByRole('button', { name: 'Configurar pagos' })).toBeVisible();
  });

  it('offers to continue when Stripe still needs details', () => {
    mocks.payouts = 'pending';

    renderPage();

    expect(screen.getByText(/configuración empezada/i)).toBeVisible();
    expect(screen.getByRole('button', { name: 'Continuar configuración' })).toBeVisible();
  });

  it('shows the account ready and sends the seller on to publish, with no Stripe button', () => {
    mocks.payouts = 'enabled';

    renderPage();

    expect(screen.getByText('Cuenta lista para cobrar')).toBeVisible();
    expect(screen.queryByRole('button', { name: /configurar|continuar/i })).toBeNull();
    expect(screen.getByRole('link', { name: 'Publicar un dorsal' })).toHaveAttribute(
      'href',
      '/vender',
    );
  });

  it('treats a back without payouts_status as not started', () => {
    mocks.payouts = undefined;

    renderPage();

    expect(screen.getByText('Pendiente de configurar')).toBeVisible();
  });

  it('checks the account once on return from Stripe and refreshes the profile, without a second click', async () => {
    mocks.status = 'complete';
    mocks.mutateAsync.mockResolvedValue({
      account_id: 'acct_1',
      onboarding_url: null,
      charges_enabled: true,
    });

    const { invalidate } = renderPage();

    expect(screen.getByText(/estamos comprobando/i)).toBeVisible();
    await waitFor(() => expect(screen.getByText('Cuenta lista para cobrar')).toBeVisible());
    expect(mocks.mutateAsync).toHaveBeenCalledTimes(1);
    expect(invalidate).toHaveBeenCalledWith({ queryKey: ['users', 'me'] });
    expect(screen.getByText(/aquí tienes el estado actualizado/i)).toBeVisible();
  });

  it('keeps offering to continue when Stripe still needs data after returning', async () => {
    mocks.status = 'complete';
    mocks.payouts = 'pending';
    mocks.mutateAsync.mockResolvedValue({
      account_id: 'acct_1',
      onboarding_url: 'https://connect.stripe.com/setup/abc',
      charges_enabled: false,
    });

    renderPage();

    await waitFor(() => expect(screen.queryByText(/estamos comprobando/i)).toBeNull());
    expect(screen.getByRole('button', { name: 'Continuar configuración' })).toBeVisible();
    expect(mocks.mutateAsync).toHaveBeenCalledTimes(1);
  });

  it('shows the account ready right after a successful setup, without reloading', async () => {
    mocks.mutateAsync.mockResolvedValueOnce({
      account_id: 'acct_1',
      onboarding_url: null,
      charges_enabled: true,
    });
    const user = userEvent.setup();

    renderPage();
    await user.click(screen.getByRole('button', { name: 'Configurar pagos' }));

    await waitFor(() => expect(screen.getByText('Cuenta lista para cobrar')).toBeVisible());
    expect(mocks.mutateAsync).toHaveBeenCalledWith();
  });

  it('opens Stripe in a new tab and refreshes the profile when the button is pressed', async () => {
    const open = vi.spyOn(window, 'open').mockReturnValue(null);
    mocks.mutateAsync.mockResolvedValue({
      account_id: 'acct_1',
      onboarding_url: 'https://connect.stripe.com/setup/abc',
      charges_enabled: false,
    });
    const user = userEvent.setup();

    const { invalidate } = renderPage();
    await user.click(screen.getByRole('button', { name: 'Configurar pagos' }));

    await waitFor(() =>
      expect(open).toHaveBeenCalledWith(
        'https://connect.stripe.com/setup/abc',
        '_blank',
        'noopener,noreferrer',
      ),
    );
    expect(invalidate).toHaveBeenCalledWith({ queryKey: ['users', 'me'] });
  });
});
