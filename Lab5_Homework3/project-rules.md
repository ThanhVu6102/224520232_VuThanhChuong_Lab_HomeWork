# PROJECT RULES: LAB 5 HW3 — MULTI-ROOM REAL-TIME CHAT & PRODUCTION DEPLOY

## 1. Hard Constraints
- **Dual Rooms:** `community-appeal-hub` (#JusticeForHimassTanVuu evidence verification) & `hen-ho-nhung-khong-yeu` (Khiem & Huong Giang tactical room).
- **Zero WebSocket Leaks:** `useRealtimeRoom(roomId, dispatch)` MUST restrict dependencies strictly to `[roomId, dispatch]` (NO `[messages]`) and return `channel.unbind_all(); pusher.unsubscribe(...); pusher.disconnect();`.
- **Scoped MongoDB Change Streams:** Watch `Message` inserts via `Message.watch([{ $match: { operationType: 'insert' } }], { fullDocument: 'updateLookup' })` with error recovery and broadcast `_id.toString()`.
- **Firebase v10+ Modular Auth & Express 5 Bearer Guard:** Frontend uses modular `initializeApp`, `getAuth`, `GoogleAuthProvider`, `signInWithPopup`; backend `verifyFirebaseToken` returns `HTTP 401` on missing/invalid Bearer token.
- **Zero Hardcoded Secrets:** `.env.example` documented, `.env` gitignored.
- **Responsive WCAG 2.2 AA:** CSS `@container chatWorkspace (max-width: 600px)` adaptive drawer with `aria-expanded`, `>= 44x44px` touch targets, `>= 4.5:1` bubble contrast (`#161F30` / `#F8FAFC`), `aria-live="polite"`.
