import { memo, useEffect } from 'react';
import { Film, Grid, SunMoon } from 'lucide-react';
import { EvidenceGrid } from './components/EvidenceGrid';
import { ReelCard } from './components/ReelCard';
import { AppProvider, useAppDispatch, useAppState } from './context/AppProvider';
import { BAN_TIMELINE_CASE_FACTS, type TelemetryReelItem } from './data/telemetryReels';
import './styles/Reels.css';

export const ThemeToggle = memo(function ThemeToggle({
  onRender,
}: {
  onRender?: () => void;
}) {
  onRender?.();
  const dispatch = useAppDispatch();

  return (
    <button
      type="button"
      className="touch-btn"
      aria-label="Toggle theme"
      onClick={() => dispatch({ type: 'TOGGLE_THEME' })}
    >
      <SunMoon size={18} />
      <span>Theme</span>
    </button>
  );
});

function getLocalVoterId(): string {
  const key = 'hw1_voter_id';
  try {
    const existing = window.localStorage.getItem(key);
    if (existing) return existing;
    const generated = `voter-${Math.random().toString(36).slice(2, 10)}`;
    window.localStorage.setItem(key, generated);
    return generated;
  } catch {
    return 'voter-browser';
  }
}

export function TelemetryReelsShell({
  onThemeToggleRender,
}: {
  onThemeToggleRender?: () => void;
}) {
  const { activeView, reels, endorsedIds } = useAppState();
  const dispatch = useAppDispatch();

  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/v2/reels', { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error('API unavailable'))))
      .then((data: TelemetryReelItem[]) => {
        if (!controller.signal.aborted && Array.isArray(data) && data.length > 0) {
          dispatch({ type: 'SET_REELS', payload: data });
        }
      })
      .catch(() => {
        // Keep grounded INITIAL_REELS when offline/test without backend
      });
    return () => controller.abort();
  }, [dispatch]);

  const handleEndorse = async (id: string) => {
    try {
      const response = await fetch(`/api/v2/reels/${id}/endorse`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'x-voter-id': getLocalVoterId(),
        },
        body: JSON.stringify({ voterId: getLocalVoterId() }),
      });

      if (response.status === 409) {
        return { status: 409, message: 'Already endorsed' };
      }
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const updated = (await response.json()) as TelemetryReelItem;
      dispatch({
        type: 'ENDORSE_SUCCESS',
        payload: { id, endorsements: updated.endorsements },
      });
      return { status: 200 };
    } catch {
      // Local optimistic fallback when backend server is not running
      if (endorsedIds.includes(id)) {
        return { status: 409, message: 'Already endorsed' };
      }
      const current = reels.find((r) => r._id === id);
      const nextCount = (current?.endorsements ?? 0) + 1;
      dispatch({ type: 'ENDORSE_SUCCESS', payload: { id, endorsements: nextCount } });
      return { status: 200 };
    }
  };

  return (
    <div className="app-shell">
      <header className="app-header">
        <div>
          <strong>#JusticeForHimassTanVuu</strong> — 60fps Telemetry Reels
        </div>
        <div className="header-actions">
          <button
            type="button"
            className={`touch-btn ${activeView === 'reels' ? 'active' : ''}`}
            aria-pressed={activeView === 'reels'}
            onClick={() => dispatch({ type: 'SET_VIEW', payload: 'reels' })}
          >
            <Film size={18} />
            <span>Reels Feed</span>
          </button>
          <button
            type="button"
            className={`touch-btn ${activeView === 'grid' ? 'active' : ''}`}
            aria-pressed={activeView === 'grid'}
            onClick={() => dispatch({ type: 'SET_VIEW', payload: 'grid' })}
          >
            <Grid size={18} />
            <span>Archive Grid</span>
          </button>
          <ThemeToggle onRender={onThemeToggleRender} />
        </div>
      </header>

      <div className="case-banner" role="region" aria-label="Esports ban case summary">
        <strong>Incident {BAN_TIMELINE_CASE_FACTS.incidentDate}:</strong>{' '}
        {BAN_TIMELINE_CASE_FACTS.summary}
      </div>

      <main>
        {activeView === 'reels' ? (
          <div className="reels-feed" aria-label="Vertical 60fps Telemetry Reels">
            {reels.map((reel) => (
              <ReelCard
                key={reel._id}
                reel={reel}
                isEndorsed={endorsedIds.includes(reel._id)}
                onEndorse={handleEndorse}
              />
            ))}
          </div>
        ) : (
          <EvidenceGrid />
        )}
      </main>
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <TelemetryReelsShell />
    </AppProvider>
  );
}
