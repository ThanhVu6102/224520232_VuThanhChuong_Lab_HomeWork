import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import App from '../App';

function renderPortal(initialEntry = '/dossier/himass') {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <App enableNetwork={false} />
    </MemoryRouter>,
  );
}

describe('Lab 4 HW3 — Esports Fair-Play Appeal Tribunal', () => {
  it('routes between Himass and TanVuu dossiers and renders Disproportionality Matrix', async () => {
    const user = userEvent.setup();
    renderPortal('/dossier/himass');

    expect(
      screen.getByRole('heading', { level: 2, name: /Himass — FP-2026-HIMASS/i }),
    ).toBeInTheDocument();
    expect(screen.getByText('DISPROPORTIONATE')).toBeInTheDocument();
    expect(screen.getByRole('timer')).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: /TanVuu/i }));
    expect(
      screen.getByRole('heading', { level: 2, name: /TanVuu — FP-2026-TANVUU/i }),
    ).toBeInTheDocument();
  });

  it('renders 404 alert boundary for unknown playerID', () => {
    renderPortal('/dossier/unknown-player');
    expect(screen.getByRole('alert')).toHaveTextContent('404: Player Dossier Not Found');
  });

  it('validates appeal form synchronously via Context and displays semantic ShowData inspector', async () => {
    const user = userEvent.setup();
    renderPortal('/dossier/himass');

    await user.click(screen.getByRole('button', { name: /Submit Appeal to Tribunal/i }));
    expect(screen.getAllByRole('alert').length).toBeGreaterThanOrEqual(4);

    await user.type(screen.getByLabelText(/Appellant \/ Counsel Name/i), 'Coach Min');
    await user.type(screen.getByLabelText(/Confirm Case Code/i), 'FP-2026-HIMASS');
    await user.type(
      screen.getByLabelText(/Evidence Archive URL/i),
      'https://evidence.tribunal.gg/himass-stage-logs',
    );
    await user.type(
      screen.getByLabelText(/Appeal Rationale/i),
      'Telemetry confirms zero unauthorized macro execution during stage play.',
    );

    await user.click(screen.getByRole('button', { name: /Submit Appeal to Tribunal/i }));

    expect(screen.getByText(/Live Appeal Receipt/i)).toBeInTheDocument();
    expect(screen.getByText('https://evidence.tribunal.gg/himass-stage-logs')).toBeInTheDocument();
  });

  it('passes automated axe-core accessibility audit with zero violations', async () => {
    const { container } = renderPortal('/dossier/himass');
    const results = await axe.run(container);
    expect(results.violations).toEqual([]);
  });
});
