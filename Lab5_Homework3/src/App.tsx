import { useEffect, useState, type FormEvent } from 'react';
import { LogIn, LogOut, Menu, MessageSquare, Send } from 'lucide-react';
import {
  ChatProvider,
  ROOM_METADATA,
  useChatDispatch,
  useChatState,
  type ChatMessage,
  type RoomId,
} from './context/ChatProvider';
import { useRealtimeRoom, type PusherFactory } from './hooks/useRealtimeRoom';
import {
  getFirebaseAuth,
  isFirebaseConfigured,
  signInWithGoogle,
  signOutUser,
} from './lib/firebase';
import './styles/ChatWorkspace.css';

export function ChatWorkspace({ pusherFactory }: { pusherFactory?: PusherFactory }) {
  const { activeRoom, messagesByRoom } = useChatState();
  const dispatch = useChatDispatch();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [draftText, setDraftText] = useState('');
  const [userName, setUserName] = useState<string>('Guest Analyst');
  const [idToken, setIdToken] = useState<string | null>(null);
  const [authNotice, setAuthNotice] = useState<string | null>(null);

  useRealtimeRoom(activeRoom, pusherFactory);

  useEffect(() => {
    const auth = getFirebaseAuth();
    if (!auth) return;
    return auth.onAuthStateChanged((user) => {
      if (user) {
        setUserName(user.displayName || user.email || 'Verified User');
        user.getIdToken().then(setIdToken).catch(() => setIdToken(null));
      } else {
        setUserName('Guest Analyst');
        setIdToken(null);
      }
    });
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    fetch(`/api/rooms/${activeRoom}/messages`, { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error('Offline'))))
      .then((data: ChatMessage[]) => {
        if (!controller.signal.aborted && Array.isArray(data) && data.length > 0) {
          dispatch({
            type: 'SET_ROOM_MESSAGES',
            payload: { roomId: activeRoom, messages: data },
          });
        }
      })
      .catch(() => {
        // Keep seeded room messages when running frontend standalone
      });
    return () => controller.abort();
  }, [activeRoom, dispatch]);

  const handleSignIn = async () => {
    setAuthNotice(null);
    if (!isFirebaseConfigured) {
      setUserName('Verified Demo User');
      setIdToken('demo-firebase-token');
      return;
    }
    try {
      await signInWithGoogle();
    } catch (err) {
      setAuthNotice(err instanceof Error ? err.message : 'Sign-in failed');
    }
  };

  const handleSignOut = async () => {
    await signOutUser();
    setUserName('Guest Analyst');
    setIdToken(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const text = draftText.trim();
    if (!text) return;

    setDraftText('');
    if (idToken && idToken !== 'demo-firebase-token') {
      try {
        const res = await fetch(`/api/rooms/${activeRoom}/messages`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${idToken}`,
          },
          body: JSON.stringify({ text }),
        });
        if (res.ok) {
          const saved = (await res.json()) as ChatMessage;
          dispatch({ type: 'APPEND_MESSAGE', payload: saved });
          return;
        }
      } catch {
        // Fall through to local append if offline
      }
    }

    dispatch({
      type: 'APPEND_MESSAGE',
      payload: {
        _id: `local-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        roomId: activeRoom,
        senderName: userName,
        role: 'member',
        text,
        createdAt: new Date().toISOString(),
      },
    });
  };

  const messages = messagesByRoom[activeRoom] ?? [];
  const meta = ROOM_METADATA[activeRoom];

  return (
    <div>
      <header className="topbar">
        <div>
          <strong>UIT-S3T Multi-Room Real-Time Chat</strong> — Signed in as: {userName}
        </div>
        <div>
          {idToken ? (
            <button type="button" className="auth-btn" onClick={handleSignOut}>
              <LogOut size={16} />
              <span>Sign Out</span>
            </button>
          ) : (
            <button type="button" className="auth-btn" onClick={handleSignIn}>
              <LogIn size={16} />
              <span>Sign In with Google</span>
            </button>
          )}
        </div>
      </header>

      {authNotice && (
        <p role="alert" style={{ padding: '0 1.25rem', color: '#fca5a5' }}>
          {authNotice}
        </p>
      )}

      <main className="chat-workspace-container">
        <button
          type="button"
          className="drawer-toggle"
          aria-expanded={drawerOpen}
          aria-controls="room-drawer"
          onClick={() => setDrawerOpen((prev) => !prev)}
        >
          <Menu size={18} />
          <span>Rooms</span>
        </button>

        <div className="chat-layout">
          <aside
            id="room-drawer"
            className="chat-drawer"
            aria-expanded={drawerOpen}
            aria-label="Chat Rooms"
          >
            <h1 style={{ fontSize: '1rem', margin: '0 0 0.25rem' }}>Active Rooms</h1>
            {(Object.keys(ROOM_METADATA) as RoomId[]).map((roomId) => (
              <button
                key={roomId}
                type="button"
                className="room-btn"
                aria-current={activeRoom === roomId ? 'page' : undefined}
                onClick={() => {
                  dispatch({ type: 'SWITCH_ROOM', payload: roomId });
                  setDrawerOpen(false);
                }}
              >
                <MessageSquare size={16} />
                <span>{ROOM_METADATA[roomId].label}</span>
              </button>
            ))}
          </aside>

          <section className="chat-main" aria-label={meta.label}>
            <div>
              <h2 style={{ margin: '0 0 0.2rem', fontSize: '1.15rem' }}>{meta.label}</h2>
              <p style={{ margin: '0 0 1rem', fontSize: '0.88rem', color: '#cbd5e1' }}>
                {meta.subtitle}
              </p>

              <div className="chat-feed" aria-live="polite" aria-label="Live messages">
                {messages.map((msg) => (
                  <article key={msg._id} className="chat-bubble">
                    <div className="chat-bubble-meta">
                      <strong>{msg.senderName}</strong> ({msg.role})
                    </div>
                    <div>{msg.text}</div>
                  </article>
                ))}
              </div>
            </div>

            <form className="chat-form" onSubmit={handleSubmit}>
              <label htmlFor="chat-message-input" className="sr-only" style={{ position: 'absolute', left: '-9999px' }}>
                Message text
              </label>
              <input
                id="chat-message-input"
                className="chat-input"
                value={draftText}
                onChange={(e) => setDraftText(e.target.value)}
                placeholder={`Message #${activeRoom}...`}
              />
              <button type="submit" className="chat-send-btn">
                <Send size={16} />
                <span>Send</span>
              </button>
            </form>
          </section>
        </div>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <ChatProvider>
      <ChatWorkspace />
    </ChatProvider>
  );
}
