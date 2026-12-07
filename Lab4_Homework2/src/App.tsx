import { SwipeDeck } from './components/SwipeDeck';
import { useProfiles } from './hooks/useProfiles';

export default function App() {
  const { profiles, loading, source } = useProfiles();

  return (
    <div className="app-shell">
      <header className="app-header">
        <h1 className="app-header__title">Hẹn Hò Nhưng Không Yêu</h1>
        <p className="app-header__subtitle">
          Dual Keyboard/Pointer Swipe Deck · LIFO Undo Stack · Derived Asymmetric Scoring · Express
          + Mongoose 8
        </p>
      </header>

      <main>
        {loading ? (
          <p role="status" aria-live="polite">
            Đang tải danh sách hồ sơ…
          </p>
        ) : (
          <SwipeDeck profiles={profiles} source={source} />
        )}
      </main>
    </div>
  );
}
