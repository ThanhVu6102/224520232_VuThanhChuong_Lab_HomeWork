import {
  createContext,
  useContext,
  useEffect,
  useReducer,
  type Dispatch,
  type ReactNode,
} from 'react';
import { INITIAL_REELS, type TelemetryReelItem } from '../data/telemetryReels';

export interface AppState {
  theme: 'dark' | 'light';
  activeView: 'reels' | 'grid';
  reels: TelemetryReelItem[];
  playerFilter: 'All' | 'Himass' | 'TanVuu';
  stageFilter: string;
  currentPage: number;
  pageSize: number;
  endorsedIds: string[];
}

export type AppAction =
  | { type: 'TOGGLE_THEME' }
  | { type: 'SET_VIEW'; payload: 'reels' | 'grid' }
  | { type: 'SET_REELS'; payload: TelemetryReelItem[] }
  | { type: 'SET_PLAYER_FILTER'; payload: 'All' | 'Himass' | 'TanVuu' }
  | { type: 'SET_STAGE_FILTER'; payload: string }
  | { type: 'SET_PAGE'; payload: number }
  | { type: 'ENDORSE_SUCCESS'; payload: { id: string; endorsements: number } };

export const initialAppState: AppState = {
  theme: 'dark',
  activeView: 'reels',
  reels: INITIAL_REELS,
  playerFilter: 'All',
  stageFilter: 'All',
  currentPage: 1,
  pageSize: 2,
  endorsedIds: [],
};

export function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'TOGGLE_THEME':
      return { ...state, theme: state.theme === 'dark' ? 'light' : 'dark' };
    case 'SET_VIEW':
      return { ...state, activeView: action.payload };
    case 'SET_REELS':
      return { ...state, reels: action.payload, currentPage: 1 };
    case 'SET_PLAYER_FILTER':
      return { ...state, playerFilter: action.payload, currentPage: 1 };
    case 'SET_STAGE_FILTER':
      return { ...state, stageFilter: action.payload, currentPage: 1 };
    case 'SET_PAGE':
      return { ...state, currentPage: Math.max(1, action.payload) };
    case 'ENDORSE_SUCCESS':
      return {
        ...state,
        endorsedIds: state.endorsedIds.includes(action.payload.id)
          ? state.endorsedIds
          : [...state.endorsedIds, action.payload.id],
        reels: state.reels.map((reel) =>
          reel._id === action.payload.id
            ? { ...reel, endorsements: action.payload.endorsements }
            : reel
        ),
      };
    default:
      return state;
  }
}

export const AppStateContext = createContext<AppState | null>(null);
export const AppDispatchContext = createContext<Dispatch<AppAction> | null>(null);

export function AppProvider({
  children,
  initialState = initialAppState,
}: {
  children: ReactNode;
  initialState?: AppState;
}) {
  const [state, dispatch] = useReducer(appReducer, initialState);

  useEffect(() => {
    document.documentElement.dataset.theme = state.theme;
  }, [state.theme]);

  return (
    <AppStateContext.Provider value={state}>
      <AppDispatchContext.Provider value={dispatch}>{children}</AppDispatchContext.Provider>
    </AppStateContext.Provider>
  );
}

export function useAppState(): AppState {
  const ctx = useContext(AppStateContext);
  if (!ctx) throw new Error('useAppState must be used inside AppProvider');
  return ctx;
}

export function useAppDispatch(): Dispatch<AppAction> {
  const ctx = useContext(AppDispatchContext);
  if (!ctx) throw new Error('useAppDispatch must be used inside AppProvider');
  return ctx;
}
