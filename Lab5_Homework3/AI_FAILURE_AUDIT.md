# AI FAILURE MODE AUDIT — LAB 5 HW3

## Defect 1: The Reactive Loop WebSocket Leak
- **AI Output:** Placed `[roomId, messages]` in `useEffect` dependency array inside `useRealtimeRoom.js`.
- **Root Cause:** Every incoming message mutated `messages`, triggering teardown and a new Pusher WebSocket handshake (20+ open/reconnecting sockets across 20 messages).
- **Verified Manual Fix:** Restricted dependencies strictly to `[roomId, dispatch]`, dispatched `{ type: 'APPEND_MESSAGE', payload: data }`, and added `channel.unbind_all()`, `pusher.unsubscribe()`, and `pusher.disconnect()` in cleanup.

## Defect 2: Deprecated Firebase v8 Namespaced Imports & Exposed Keys
- **AI Output:** Generated `firebase.initializeApp()` and `firebase.auth().currentUser` alongside hardcoded Pusher keys.
- **Root Cause:** Legacy v8 namespace fails tree-shaking and breaks under Firebase v10+/v11+ modular SDK; hardcoded keys violate secret hygiene.
- **Verified Manual Fix:** Migrated `src/lib/firebase.ts` to modular `initializeApp`, `getAuth`, `GoogleAuthProvider`, `signInWithPopup` and moved all keys to `import.meta.env.VITE_*` / `process.env.*`.

## Defect 3: Unauthenticated MongoDB Chat Writes
- **AI Output:** Accepted `senderUid` directly from `req.body` without verifying the `Authorization: Bearer <token>` header.
- **Root Cause:** Allows spoofed `senderUid` payloads to persist directly to MongoDB.
- **Verified Manual Fix:** Added `server/middleware/verifyFirebaseToken.js` validating Bearer tokens with `admin.auth().verifyIdToken(token)` and returning `401 Unauthorized` before route handlers execute.
