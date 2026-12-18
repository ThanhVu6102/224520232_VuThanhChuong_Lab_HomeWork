# TASK DECOMPOSITION — LAB 5 HW3

1. **Backend Auth & Change Streams:** Implement `Message` Mongoose 8 schema, `verifyFirebaseToken` Express 5 Bearer guard, `startMessageChangeStream` with error recovery, and room message routes.
2. **Leak-Free Real-Time & Firebase v10+ Frontend:** Build `src/lib/firebase.ts` (modular SDK), `src/context/ChatProvider.tsx` (Split Context + pure `chatReducer`), and `src/hooks/useRealtimeRoom.ts` (`[roomId, dispatch]` + `unbind_all()`/`disconnect()`).
3. **Adaptive WCAG 2.2 AA UI:** Build `src/styles/ChatWorkspace.css` (`@container chatWorkspace (max-width: 600px)`, `44x44px` targets, `#161F30`/`#F8FAFC` contrast) and `src/App.tsx` with dual rooms and `aria-live="polite"`.
4. **Verification:** Vitest suite verifying 1 WebSocket connection across 20+ messages, `verifyFirebaseToken` 401/200 behavior, Change Stream fanout, and `axe-core` WCAG compliance.
