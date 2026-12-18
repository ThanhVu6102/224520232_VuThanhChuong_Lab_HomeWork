# TASK DECOMPOSITION — LAB 5 HW1

1. **State & Context Architecture:** Implement pure `appReducer` and split `AppStateContext` / `AppDispatchContext` in `src/context/AppProvider.tsx` with `dataset.theme` sync.
2. **Telemetry Reels & HUD UI:** Build `RecoilTelemetryHud.tsx`, `ReelCard.tsx` (`IntersectionObserver` 0.75 + guarded `play().catch()`), `EvidenceGrid.tsx` (zero-effect `useMemo` filtering + pagination), and `Reels.css` (`100dvh`, `scroll-snap`, `@keyframes marquee`, `prefers-reduced-motion`).
3. **Mongoose 8 + Express 5 Backend:** Define `EvidenceReel` and `AppealSignature` (`{ reelId, voterHash }` unique index) and idempotent `PATCH /api/v2/reels/:id/endorse` + `POST /api/v2/reels/:id/signatures` returning `409` on `E11000`.
4. **Verification:** Vitest suite verifying Split Context isolation, derived filtering, HUD badges (`NOMINAL`/`MARGINAL`/`DESYNC`), `IntersectionObserver` teardown, and backend `$inc` idempotency.
