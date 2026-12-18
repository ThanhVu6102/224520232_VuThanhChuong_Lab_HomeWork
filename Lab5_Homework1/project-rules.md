# PROJECT RULES: LAB 5 HW1 — #JusticeForHimassTanVuu TELEMETRY REELS PLATFORM

## 1. Hard Constraints
- **Split Context + Pure useReducer:** Decouple `AppStateContext` and `AppDispatchContext` so dispatch-only consumers (e.g. `ThemeToggle`) never re-render when feed filters or pagination change.
- **Zero-Effect Derived Filtering:** Compute filtered and paginated clips synchronously via `useMemo`; use `AbortController` + `signal.aborted` for async fetching.
- **60fps Vertical Reels & Accessibility:** `100dvh` scroll-snap container (`scroll-snap-type: y mandatory`), `object-fit: cover`, `IntersectionObserver({ threshold: 0.75 })` with guarded `video.play().catch()`, `observer.disconnect()` cleanup, pure CSS `@keyframes marquee` with `prefers-reduced-motion: reduce`, and WCAG 2.2 AA (`>= 44x44px` touch targets, `aria-pressed`, stable `_id` keys).
- **Idempotent Atomic `$inc` Backend (Express 5 + Mongoose 8):** `AppealSignature` compound unique index `{ reelId: 1, voterHash: 1 }`; insert signature first, then `EvidenceReel.findByIdAndUpdate(id, { $inc: { endorsements: 1 } }, { new: true, runValidators: true })`, returning `HTTP 409` on `E11000` with zero counter increment.
