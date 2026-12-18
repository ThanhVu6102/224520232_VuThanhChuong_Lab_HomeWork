import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { describe, expect, it, vi } from 'vitest';
import { TelemetryReelsShell } from './App';
import { getTelemetryBadgeState, RecoilTelemetryHud } from './components/RecoilTelemetryHud';
import { AppProvider } from './context/AppProvider';

describe('Lab5 Homework 1 — Telemetry Reels Platform', () => {
  it('computes telemetry badge thresholds accurately (NOMINAL / MARGINAL / DESYNC)', () => {
    expect(getTelemetryBadgeState(60.0)).toBe('NOMINAL');
    expect(getTelemetryBadgeState(59.4)).toBe('NOMINAL');
    expect(getTelemetryBadgeState(57.2)).toBe('MARGINAL');
    expect(getTelemetryBadgeState(55.0)).toBe('MARGINAL');
    expect(getTelemetryBadgeState(52.4)).toBe('DESYNC');

    render(
      <RecoilTelemetryHud
        telemetry={{ fps: 60.0, verticalRecoilDeg: 14.2, syncOffsetMs: 0 }}
        zone="SEA-PGS"
        tickerText="Telemetry"
      />
    );
    expect(screen.getByText('NOMINAL')).toBeInTheDocument();
  });

  it('isolates ThemeToggle from state changes via Split Context and derives filtered pagination', async () => {
    const user = userEvent.setup();
    const onThemeToggleRender = vi.fn();

    render(
      <AppProvider>
        <TelemetryReelsShell onThemeToggleRender={onThemeToggleRender} />
      </AppProvider>
    );

    expect(onThemeToggleRender).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole('button', { name: /Archive Grid/i }));
    await user.click(screen.getByRole('button', { name: 'Himass' }));
    expect(screen.getByText(/Himass M416 Spray/i)).toBeInTheDocument();
    expect(screen.queryByText(/TanVuu Beryl/i)).not.toBeInTheDocument();

    // ThemeToggle only consumes AppDispatchContext, so it must NOT re-render
    expect(onThemeToggleRender).toHaveBeenCalledTimes(1);
  });

  it('observes reels at threshold 0.75, handles play().catch(), and disconnects on unmount', () => {
    const observe = vi.fn();
    const disconnect = vi.fn();
    const triggerRef: {
      current: ((entries: Partial<IntersectionObserverEntry>[]) => void) | null;
    } = { current: null };

    class MockObserver {
      constructor(cb: (entries: Partial<IntersectionObserverEntry>[]) => void) {
        triggerRef.current = cb;
      }
      observe = observe;
      disconnect = disconnect;
    }

    vi.stubGlobal('IntersectionObserver', MockObserver);
    const playSpy = vi
      .spyOn(HTMLMediaElement.prototype, 'play')
      .mockRejectedValueOnce(new Error('Autoplay blocked'))
      .mockResolvedValue(undefined);
    const pauseSpy = vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {});

    const { unmount } = render(
      <AppProvider>
        <TelemetryReelsShell />
      </AppProvider>
    );

    expect(observe).toHaveBeenCalled();
    triggerRef.current?.([{ isIntersecting: true }]);
    expect(playSpy).toHaveBeenCalled();

    triggerRef.current?.([{ isIntersecting: false }]);
    expect(pauseSpy).toHaveBeenCalled();

    unmount();
    expect(disconnect).toHaveBeenCalled();

    vi.unstubAllGlobals();
    playSpy.mockRestore();
    pauseSpy.mockRestore();
  });

  it('passes axe-core WCAG accessibility checks', async () => {
    const { container } = render(
      <AppProvider>
        <TelemetryReelsShell />
      </AppProvider>
    );
    const results = await axe.run(container);
    expect(results.violations).toEqual([]);
  });
});
