import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { TransactionsLink } from '../transactions-link';

describe('TransactionsLink', () => {
  it('is an icon link, named for assistive tech, straight to the purchases and sales history', () => {
    render(<TransactionsLink label="Compras y ventas" />);

    const link = screen.getByRole('link', { name: 'Compras y ventas' });
    expect(link).toHaveAttribute('href', '/perfil/historial');
    expect(link).toHaveAttribute('title', 'Compras y ventas');
  });
});
