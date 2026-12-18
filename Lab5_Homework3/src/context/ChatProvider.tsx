import {
  createContext,
  useContext,
  useReducer,
  type Dispatch,
  type ReactNode,
} from 'react';

export type RoomId = 'community-appeal-hub' | 'hen-ho-nhung-khong-yeu';

export interface ChatMessage {
  _id: string;
  roomId: RoomId;
  senderName: string;
  role: string;
  text: string;
  createdAt: string;
}

export interface ChatState {
  activeRoom: RoomId;
  messagesByRoom: Record<RoomId, ChatMessage[]>;
}

export type ChatAction =
  | { type: 'SWITCH_ROOM'; payload: RoomId }
  | { type: 'SET_ROOM_MESSAGES'; payload: { roomId: RoomId; messages: ChatMessage[] } }
  | { type: 'APPEND_MESSAGE'; payload: ChatMessage };

export const ROOM_METADATA: Record<RoomId, { label: string; subtitle: string }> = {
  'community-appeal-hub': {
    label: 'Community Appeal Hub',
    subtitle: '#JusticeForHimassTanVuu evidence verification',
  },
  'hen-ho-nhung-khong-yeu': {
    label: 'Hen Ho Nhung Khong Yeu',
    subtitle: 'Khiem & Huong Giang tactical debate room',
  },
};

export const initialChatState: ChatState = {
  activeRoom: 'community-appeal-hub',
  messagesByRoom: {
    'community-appeal-hub': [
      {
        _id: 'seed-msg-1',
        roomId: 'community-appeal-hub',
        senderName: 'S3T Analyst',
        role: 'analyst',
        text: '60fps handcam POV verified at 0ms sync offset for Sept 23, 2026 PGS logs.',
        createdAt: '2026-09-23T14:45:00Z',
      },
    ],
    'hen-ho-nhung-khong-yeu': [
      {
        _id: 'seed-msg-2',
        roomId: 'hen-ho-nhung-khong-yeu',
        senderName: 'Khiem',
        role: 'moderator',
        text: 'Tactical room ready — Huong Giang & team reviewing rotation timings.',
        createdAt: '2026-09-23T14:46:00Z',
      },
    ],
  },
};

export function chatReducer(state: ChatState, action: ChatAction): ChatState {
  switch (action.type) {
    case 'SWITCH_ROOM':
      return { ...state, activeRoom: action.payload };
    case 'SET_ROOM_MESSAGES':
      return {
        ...state,
        messagesByRoom: {
          ...state.messagesByRoom,
          [action.payload.roomId]: action.payload.messages,
        },
      };
    case 'APPEND_MESSAGE': {
      const msg = action.payload;
      const existing = state.messagesByRoom[msg.roomId] ?? [];
      if (existing.some((m) => m._id === msg._id)) {
        return state;
      }
      return {
        ...state,
        messagesByRoom: {
          ...state.messagesByRoom,
          [msg.roomId]: [...existing, msg],
        },
      };
    }
    default:
      return state;
  }
}

export const ChatStateContext = createContext<ChatState | null>(null);
export const ChatDispatchContext = createContext<Dispatch<ChatAction> | null>(null);

export function ChatProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(chatReducer, initialChatState);
  return (
    <ChatStateContext.Provider value={state}>
      <ChatDispatchContext.Provider value={dispatch}>{children}</ChatDispatchContext.Provider>
    </ChatStateContext.Provider>
  );
}

export function useChatState() {
  const ctx = useContext(ChatStateContext);
  if (!ctx) throw new Error('useChatState must be used inside ChatProvider');
  return ctx;
}

export function useChatDispatch() {
  const ctx = useContext(ChatDispatchContext);
  if (!ctx) throw new Error('useChatDispatch must be used inside ChatProvider');
  return ctx;
}
