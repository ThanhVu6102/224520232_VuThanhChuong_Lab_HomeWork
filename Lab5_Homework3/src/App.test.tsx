import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { describe, expect, it, vi } from 'vitest';
import { ChatWorkspace } from './App';
import { ChatProvider, type ChatMessage } from './context/ChatProvider';
import type { PusherFactory } from './hooks/useRealtimeRoom';

describe('Lab5 Homework 3 — Multi-Room Real-Time Chat', () => {
  it('maintains exactly 1 WebSocket connection across 25 incoming messages and cleans up on switch/unmount', async () => {
    const user = userEvent.setup();
    let handler: ((data: ChatMessage) => void) | null = null;
    const unbind_all = vi.fn();
    const unsubscribe = vi.fn();
    const disconnect = vi.fn();

    const pusherFactory = vi.fn<PusherFactory>(() => ({
      subscribe: () => ({
        bind: (_evt, cb) => {
          handler = cb;
        },
        unbind_all,
      }),
      unsubscribe,
      disconnect,
    }));

    const { unmount } = render(
      <ChatProvider>
        <ChatWorkspace pusherFactory={pusherFactory} />
      </ChatProvider>
    );

    expect(pusherFactory).toHaveBeenCalledTimes(1);

    // Simulate 25 incoming real-time chat frames
    act(() => {
      for (let i = 1; i <= 25; i++) {
        handler?.({
          _id: `ws-msg-${i}`,
          roomId: 'community-appeal-hub',
          senderName: 'Verifier',
          role: 'analyst',
          text: `Live telemetry frame #${i}`,
          createdAt: new Date().toISOString(),
        });
      }
    });

    expect(screen.getByText('Live telemetry frame #25')).toBeInTheDocument();
    // Critical: still exactly 1 connection across 25 messages!
    expect(pusherFactory).toHaveBeenCalledTimes(1);
    expect(disconnect).not.toHaveBeenCalled();

    // Switch to Hen Ho Nhung Khong Yeu room -> tears down previous room cleanly
    await user.click(screen.getByRole('button', { name: /Hen Ho Nhung Khong Yeu/i }));
    expect(unbind_all).toHaveBeenCalledTimes(1);
    expect(unsubscribe).toHaveBeenCalledWith('room-community-appeal-hub');
    expect(disconnect).toHaveBeenCalledTimes(1);
    expect(pusherFactory).toHaveBeenCalledTimes(2);
    expect(screen.getByText(/Tactical room ready/i)).toBeInTheDocument();

    unmount();
    expect(unbind_all).toHaveBeenCalledTimes(2);
    expect(disconnect).toHaveBeenCalledTimes(2);
  });

  it('toggles adaptive drawer aria-expanded and passes axe-core WCAG checks', async () => {
    const user = userEvent.setup();
    const noopFactory: PusherFactory = () => ({
      subscribe: () => ({ bind: () => {}, unbind_all: () => {} }),
      unsubscribe: () => {},
      disconnect: () => {},
    });

    const { container } = render(
      <ChatProvider>
        <ChatWorkspace pusherFactory={noopFactory} />
      </ChatProvider>
    );

    const toggle = screen.getByRole('button', { name: /Rooms/i });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await user.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');

    const results = await axe.run(container);
    expect(results.violations).toEqual([]);
  });
});
