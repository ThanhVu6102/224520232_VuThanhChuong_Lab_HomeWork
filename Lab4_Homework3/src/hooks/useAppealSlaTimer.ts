import { useEffect, useRef, useState } from 'react';

export interface SlaTimerState {
  remainingMs: number;
  formatted: string;
  isExpired: boolean;
  lastSyncedAt: number;
}

export function formatSlaDuration(ms: number): string {
  const totalSeconds = Math.max(0, Math.ceil(ms / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return [hours, minutes, seconds].map((unit) => String(unit).padStart(2, '0')).join(':');
}

export function useAppealSlaTimer(
  targetEpochMs: number,
  clockEndpoint: string | null = '/api/clock',
): SlaTimerState {
  const clockOffsetRef = useRef(0);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [lastSyncedAt, setLastSyncedAt] = useState(() => Date.now());

  useEffect(() => {
    const controller = new AbortController();

    const resyncTimerWithServer = async () => {
      const localBefore = Date.now();
      setNowMs(localBefore);
      setLastSyncedAt(localBefore);

      if (!clockEndpoint) return;
      try {
        const res = await fetch(clockEndpoint, { signal: controller.signal });
        if (!res.ok) return;
        const payload = (await res.json()) as { serverNowMs?: number };
        if (!controller.signal.aborted && typeof payload.serverNowMs === 'number') {
          const localAfter = Date.now();
          clockOffsetRef.current = payload.serverNowMs - localAfter;
          setNowMs(localAfter + clockOffsetRef.current);
          setLastSyncedAt(localAfter);
        }
      } catch {
        // Offline / aborted: keep system clock synchronization
      }
    };

    const tick = () => {
      setNowMs(Date.now() + clockOffsetRef.current);
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        void resyncTimerWithServer();
      }
    };

    void resyncTimerWithServer();
    const intervalId = window.setInterval(tick, 1000);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      controller.abort();
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [targetEpochMs, clockEndpoint]);

  const remainingMs = Math.max(0, targetEpochMs - nowMs);
  return {
    remainingMs,
    formatted: formatSlaDuration(remainingMs),
    isExpired: remainingMs <= 0,
    lastSyncedAt,
  };
}
