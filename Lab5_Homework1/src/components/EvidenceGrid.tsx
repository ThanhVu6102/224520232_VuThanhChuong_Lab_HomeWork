import { useMemo } from 'react';
import { useAppDispatch, useAppState } from '../context/AppProvider';
import { getTelemetryBadgeState } from './RecoilTelemetryHud';

export function EvidenceGrid() {
  const { reels, playerFilter, stageFilter, currentPage, pageSize } = useAppState();
  const dispatch = useAppDispatch();

  const stages = useMemo(
    () => ['All', ...Array.from(new Set(reels.map((item) => item.stage)))],
    [reels]
  );

  // Pure derived filtering & pagination — zero secondary useEffect
  const filtered = useMemo(
    () =>
      reels.filter(
        (item) =>
          (playerFilter === 'All' || item.player === playerFilter) &&
          (stageFilter === 'All' || item.stage === stageFilter)
      ),
    [reels, playerFilter, stageFilter]
  );

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);

  const paginated = useMemo(() => {
    const startIdx = (safePage - 1) * pageSize;
    return filtered.slice(startIdx, startIdx + pageSize);
  }, [filtered, safePage, pageSize]);

  return (
    <section className="evidence-container" aria-label="Filtered Evidence Archive">
      <div className="filter-bar">
        <div className="filter-group" role="group" aria-label="Filter by player">
          {(['All', 'Himass', 'TanVuu'] as const).map((player) => (
            <button
              key={player}
              type="button"
              className={`touch-btn ${playerFilter === player ? 'active' : ''}`}
              aria-pressed={playerFilter === player}
              onClick={() => dispatch({ type: 'SET_PLAYER_FILTER', payload: player })}
            >
              {player}
            </button>
          ))}
        </div>

        <label className="stage-select-label">
          <span>Stage:</span>
          <select
            className="touch-select"
            value={stageFilter}
            onChange={(e) => dispatch({ type: 'SET_STAGE_FILTER', payload: e.target.value })}
          >
            {stages.map((stage) => (
              <option key={stage} value={stage}>
                {stage}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="evidence-grid">
        {paginated.map((item) => {
          const badge = getTelemetryBadgeState(item.fps);
          return (
            <article key={item._id} className="evidence-card">
              <div className="card-header">
                <span className="player-pill">{item.player}</span>
                <span className={`hud-badge hud-badge-${badge.toLowerCase()}`}>{badge}</span>
              </div>
              <h3>{item.title}</h3>
              <p className="card-meta">
                {item.stage} • {item.fps.toFixed(1)} fps • Recoil {item.verticalRecoilDeg}° •
                Desync {item.syncOffsetMs}ms
              </p>
              <p className="card-meta">
                Ban Log: {item.banTimestampIso} • Endorsements: {item.endorsements}
              </p>
            </article>
          );
        })}
      </div>

      <div className="pagination-bar">
        <button
          type="button"
          className="touch-btn"
          disabled={safePage <= 1}
          onClick={() => dispatch({ type: 'SET_PAGE', payload: safePage - 1 })}
        >
          Previous
        </button>
        <span aria-live="polite">
          Page {safePage} of {totalPages}
        </span>
        <button
          type="button"
          className="touch-btn"
          disabled={safePage >= totalPages}
          onClick={() => dispatch({ type: 'SET_PAGE', payload: safePage + 1 })}
        >
          Next
        </button>
      </div>
    </section>
  );
}
