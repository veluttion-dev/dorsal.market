import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { FeedbackHeaderButton } from '../feedback-header-button.client';
import { FeedbackTab } from '../feedback-tab.client';
import { openFeedback } from '../open-feedback';

describe('FeedbackTab', () => {
  it('renders a side tab with an accessible name', () => {
    render(<FeedbackTab />);

    const tab = screen.getByRole('button', { name: /enviar feedback/i });

    expect(tab).toHaveTextContent('¡Ayúdanos a mejorar!');
    expect(tab).toHaveClass('h-11');
  });

  it('opens from elsewhere, as the mobile menu does', async () => {
    render(<FeedbackTab />);

    act(() => openFeedback());

    expect(await screen.findByRole('dialog')).toBeInTheDocument();
  });

  it('opens from the mobile header button and gives it the focus back', async () => {
    const user = userEvent.setup();
    render(
      <>
        <FeedbackHeaderButton />
        <FeedbackTab />
      </>,
    );
    const header = screen.getAllByRole('button', { name: /enviar feedback/i })[0] as HTMLElement;

    await user.click(header);
    await user.click(screen.getByRole('button', { name: /cerrar/i }));

    expect(header).toHaveFocus();
  });

  it('opens the feedback dialog', async () => {
    const user = userEvent.setup();
    render(<FeedbackTab />);
    const tab = screen.getByRole('button', { name: /enviar feedback/i });

    await user.click(tab);

    expect(tab).not.toBeInTheDocument();
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /enviar feedback/i })).toBeInTheDocument();
  });

  it('returns focus to the tab when the dialog closes', async () => {
    const user = userEvent.setup();
    render(<FeedbackTab />);

    await user.click(screen.getByRole('button', { name: /enviar feedback/i }));
    await user.click(screen.getByRole('button', { name: /cerrar/i }));

    expect(screen.getByRole('button', { name: /enviar feedback/i })).toHaveFocus();
  });
});
