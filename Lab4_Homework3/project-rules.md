# PROJECT RULES: LAB 4 HW3 — ESPORTS FAIR-PLAY APPEAL TRIBUNAL

## 1. Hard Constraints
- **Multi-Route Dossiers (React Router v7):** Nested `<Outlet />` layout with dynamic route `/dossier/:playerID` covering `himass` and `tanvuu`, plus an explicit `role="alert"` 404 boundary for unknown players.
- **Disproportionality Derived Matrix:** Computed synchronously during render with `useMemo(() => computeDisproportionalityMatrix(dossier), [dossier])`.
- **Context-Driven Appeal Form Engine:** Synchronous derived validation in render pass via `FormContext` + `InputField` (`useId()`, `aria-invalid`, `aria-describedby`) + semantic `<dl>` `ShowData` inspector. ZERO `useEffect` validation waterfalls.
- **Zero-Drift SLA Countdown (`useAppealSlaTimer`):** Synchronized strictly against UTC clock delta (`deadlineEpochMs - Date.now()`) with `document.addEventListener('visibilitychange', ...)` server/clock resync and complete unmount cleanup.
- **Full-Stack Express + Mongoose 8 Hygiene:** `AbortController` + `signal.aborted` guards on frontend; `process.env.MONGODB_URI` guard, zero deprecated Mongoose flags, `async/await` + `.lean()`, CORS, and strict POST validation with `crypto.randomUUID()` on backend.
