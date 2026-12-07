import { useState, type KeyboardEvent, type PointerEvent } from 'react';
import type { ProfileCard } from '../data/defaultProfiles';
import './SwipeDeck.css';

export type SwipeDirection = 'left' | 'right' | 'up';
export type SwipeActionType = 'PASS' | 'LIKE' | 'SUPER_LIKE';

export interface SwipeHistoryItem {
  profile: ProfileCard;
  direction: SwipeDirection;
  type: SwipeActionType;
  timestamp: number;
}

export interface SwipeDeckProps {
  profiles: ProfileCard[];
  source?: 'api' | 'fallback';
  persistApi?: boolean;
}

const DIRECTION_TO_TYPE: Record<SwipeDirection, SwipeActionType> = {
  left: 'PASS',
  right: 'LIKE',
  up: 'SUPER_LIKE',
};

const SWIPE_THRESHOLD_PX = 50;

export function calculateAsymmetricScore(history: SwipeHistoryItem[]): number {
  return history.reduce((acc, action) => {
    if (action.type === 'SUPER_LIKE') return acc + 20;
    if (action.type === 'LIKE') return acc + 10;
    return acc - 5;
  }, 0);
}

export function SwipeDeck({
  profiles,
  source = 'fallback',
  persistApi = true,
}: SwipeDeckProps) {
  const [history, setHistory] = useState<SwipeHistoryItem[]>([]);
  const [startPos, setStartPos] = useState<{ x: number; y: number } | null>(null);
  const [dragOffset, setDragOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [syncMessage, setSyncMessage] = useState<string>('');

  // Purely derived state during render — zero useEffect synchronization
  const currentIndex = history.length;
  const activeCard = profiles[currentIndex] ?? null;
  const remainingCount = Math.max(0, profiles.length - currentIndex);
  const score = calculateAsymmetricScore(history);
  const likesCount = history.filter((item) => item.type !== 'PASS').length;
  const passCount = history.length - likesCount;
  const matchRate = history.length === 0 ? 0 : Math.round((likesCount / history.length) * 100);

  const persistSwipe = (item: SwipeHistoryItem) => {
    if (!persistApi) return;
    fetch('/api/swipe', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        profileId: item.profile.profileId,
        profileName: item.profile.name,
        direction: item.direction,
        type: item.type,
      }),
    })
      .then((res) => {
        if (res.ok) {
          setSyncMessage(`Đã lưu ${item.type} (${item.profile.name}) lên MongoDB.`);
        }
      })
      .catch(() => {
        setSyncMessage('Đang chạy chế độ local (API chưa bật).');
      });
  };

  const swipe = (direction: SwipeDirection) => {
    if (!activeCard) return;
    const nextItem: SwipeHistoryItem = {
      profile: activeCard,
      direction,
      type: DIRECTION_TO_TYPE[direction],
      timestamp: Date.now(),
    };
    setHistory((prev) => [...prev, nextItem]);
    persistSwipe(nextItem);
  };

  // LIFO Undo Stack pop
  const undoLastSwipe = () => {
    if (history.length === 0) return;
    setHistory((prev) => prev.slice(0, -1));
    if (persistApi) {
      fetch('/api/swipe/last', { method: 'DELETE' }).catch(() => undefined);
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      swipe('left');
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      swipe('right');
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      swipe('up');
    } else if (event.key === 'Backspace') {
      event.preventDefault();
      undoLastSwipe();
    }
  };

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (!activeCard) return;
    setStartPos({ x: event.clientX, y: event.clientY });
    setDragOffset({ x: 0, y: 0 });
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!startPos) return;
    setDragOffset({
      x: event.clientX - startPos.x,
      y: event.clientY - startPos.y,
    });
  };

  const handlePointerUp = (event: PointerEvent<HTMLDivElement>) => {
    if (!startPos) return;
    const dx = event.clientX - startPos.x;
    const dy = event.clientY - startPos.y;
    setStartPos(null);
    setDragOffset({ x: 0, y: 0 });

    if (dx > SWIPE_THRESHOLD_PX) {
      swipe('right');
    } else if (dx < -SWIPE_THRESHOLD_PX) {
      swipe('left');
    } else if (dy < -SWIPE_THRESHOLD_PX) {
      swipe('up');
    }
  };

  return (
    <section className="swipe-layout" aria-label="Interactive swipe deck">
      <div className="metrics-bar" aria-live="polite">
        <div className="metric-pill">
          <span className="metric-pill__label">Asymmetric Score</span>
          <strong className="metric-pill__value" data-testid="score-value">
            {score}
          </strong>
        </div>
        <div className="metric-pill">
          <span className="metric-pill__label">Remaining</span>
          <strong className="metric-pill__value">{remainingCount}</strong>
        </div>
        <div className="metric-pill">
          <span className="metric-pill__label">Like / Pass</span>
          <strong className="metric-pill__value">
            {likesCount} / {passCount} ({matchRate}%)
          </strong>
        </div>
        <div className="metric-pill">
          <span className="metric-pill__label">Data Source</span>
          <strong className="metric-pill__value">
            {source === 'api' ? 'MongoDB API' : 'Local Seed'}
          </strong>
        </div>
      </div>

      <div
        className="deck-stage"
        tabIndex={0}
        role="region"
        aria-label="Swipe deck. Use ArrowLeft to pass, ArrowRight to like, ArrowUp to super like, or Backspace to undo."
        onKeyDown={handleKeyDown}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={() => {
          setStartPos(null);
          setDragOffset({ x: 0, y: 0 });
        }}
      >
        {activeCard ? (
          <article
            className="profile-card"
            style={{
              borderColor: activeCard.accent,
              transform: `translate3d(${dragOffset.x}px, ${dragOffset.y}px, 0) rotate(${dragOffset.x * 0.04}deg)`,
            }}
          >
            <div className="profile-card__banner" style={{ background: activeCard.accent }}>
              <span className="profile-card__id">{activeCard.profileId}</span>
              <span className="profile-card__vibe">{activeCard.vibe}</span>
            </div>
            <div className="profile-card__body">
              <h2 className="profile-card__name">
                {activeCard.name}, {activeCard.age}
              </h2>
              <p className="profile-card__bio">{activeCard.bio}</p>
              <p className="profile-card__rule">
                <strong>Nguyên tắc:</strong> {activeCard.rule}
              </p>
            </div>
          </article>
        ) : (
          <div className="deck-empty" role="status">
            <h2>Đã hết thẻ trong hàng đợi!</h2>
            <p>Nhấn Backspace hoặc nút Undo để hoàn tác thẻ gần nhất theo LIFO.</p>
          </div>
        )}
      </div>

      <div className="deck-controls">
        <button
          type="button"
          className="action-btn action-btn--pass"
          aria-label="Pass profile (ArrowLeft, -5 points)"
          disabled={!activeCard}
          onClick={() => swipe('left')}
        >
          ✕ Pass (-5)
        </button>
        <button
          type="button"
          className="action-btn action-btn--undo"
          aria-label="Undo last swipe (Backspace)"
          disabled={history.length === 0}
          onClick={undoLastSwipe}
        >
          ↺ Undo ({history.length})
        </button>
        <button
          type="button"
          className="action-btn action-btn--super"
          aria-label="Super like profile (ArrowUp, +20 points)"
          disabled={!activeCard}
          onClick={() => swipe('up')}
        >
          ★ Super (+20)
        </button>
        <button
          type="button"
          className="action-btn action-btn--like"
          aria-label="Like profile (ArrowRight, +10 points)"
          disabled={!activeCard}
          onClick={() => swipe('right')}
        >
          ♥ Like (+10)
        </button>
      </div>

      <p className="deck-hint">
        Phím tắt: <code>←</code> Pass (-5) · <code>→</code> Like (+10) · <code>↑</code> Super Like
        (+20) · <code>Backspace</code> LIFO Undo · Hoặc kéo thẻ bằng chuột/cảm ứng.
      </p>

      {syncMessage && (
        <p className="deck-sync" role="status" aria-live="polite">
          {syncMessage}
        </p>
      )}

      <section className="history-panel" aria-labelledby="history-heading">
        <h3 id="history-heading">LIFO Undo Stack (Top → Bottom)</h3>
        {history.length === 0 ? (
          <p className="history-empty">Chưa có lượt quẹt nào.</p>
        ) : (
          <ol className="history-list">
            {[...history].reverse().map((entry) => (
              <li key={`${entry.profile.profileId}-${entry.timestamp}`} className="history-item">
                <span>{entry.profile.name}</span>
                <span className={`history-tag history-tag--${entry.direction}`}>
                  {entry.type}
                </span>
              </li>
            ))}
          </ol>
        )}
      </section>
    </section>
  );
}
