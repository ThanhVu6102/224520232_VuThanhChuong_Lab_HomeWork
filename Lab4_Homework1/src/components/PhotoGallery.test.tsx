import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import App from '../App';

function renderAt(initialEntry = '/') {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <App />
    </MemoryRouter>,
  );
}

describe('Lab 4 HW1 — Photo & Evidence Gallery SPA', () => {
  it('supports deep linking with ?category= and ?photoId= inside native <dialog>', () => {
    renderAt('/?category=forensics&photoId=ev-01');

    expect(screen.getByText(/Showing 2 of 6 exhibits in forensics/i)).toBeInTheDocument();

    const dialog = screen.getByRole('dialog', { hidden: true });
    expect(dialog.tagName).toBe('DIALOG');
    expect(dialog).toHaveAttribute('open');
    expect(screen.getByRole('heading', { level: 2, name: 'Server Tick Packet Capture #14' })).toBeInTheDocument();
  });

  it('preserves active category filter when closing the lightbox dialog', async () => {
    const user = userEvent.setup();
    renderAt('/?category=forensics&photoId=ev-01');

    const closeBtn = screen.getByRole('button', { name: 'Close evidence lightbox' });
    await user.click(closeBtn);

    const dialog = document.querySelector('dialog');
    expect(dialog).not.toHaveAttribute('open');
    expect(screen.getByText(/Showing 2 of 6 exhibits in forensics/i)).toBeInTheDocument();
  });

  it('navigates to lazy-loaded exhibit dossier and renders 404 for unknown ID', async () => {
    renderAt('/evidence/does-not-exist');

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('404: Evidence Exhibit Not Found');
    });
  });

  it('passes WCAG 2.2 AA automated axe-core checks with zero violations', async () => {
    const { container } = renderAt('/');
    const results = await axe.run(container);
    expect(results.violations).toEqual([]);
  });
});
