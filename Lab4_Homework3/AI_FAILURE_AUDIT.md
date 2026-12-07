# AI FAILURE MODE AUDIT — LAB 4 HW3

## Defect 1: 5-Layer `useEffect` Form Validation Waterfall
- **AI Output:** Placed `validateField()` and `setErrors()` inside chained `useEffect` hooks across `InputField` and `AppealForm`.
- **Diagnostic Method:** React render-pass trace showed cascading re-renders on every keystroke and stale `isValid` state when rapidly submitting appeals.
- **Refactored Solution:** Computed all field and cross-field errors synchronously during render inside `AppealForm`, exposing `{ values, errors, isValid, touched, handleChange, handleBlur }` via `FormContext` with zero `useEffect` validation hooks.

## Defect 2: Background-Tab SLA Countdown Drift
- **AI Output:** `setInterval(() => setSecondsLeft(s => s - 1), 1000)` without clock synchronization or `visibilitychange` handling.
- **Diagnostic Method:** Simulated browser tab throttling / visibility toggle; counter drifted behind actual UTC deadline when backgrounded.
- **Refactored Solution:** Built `useAppealSlaTimer(deadlineIso)` calculating `targetMs - (Date.now() + clockOffsetMs)` on every tick and attaching a `visibilitychange` listener that immediately resyncs against `/api/clock` (falling back to system UTC) when `document.visibilityState === 'visible'`.

## Defect 3: Leaky `didCancel` Flag on Rapid Dossier Channel Switching
- **AI Output:** `let didCancel = false; fetch(...).then(...)` without cancelling in-flight HTTP requests when switching rapidly between `/dossier/himass` and `/dossier/tanvuu`.
- **Diagnostic Method:** Chrome DevTools Network panel under Slow 3G confirmed zombie responses remaining pending and out-of-order state flashes.
- **Refactored Solution:** Replaced boolean flags in `useAppeals` with `AbortController` (`signal: controller.signal`), `if (!controller.signal.aborted)` guards in `try/catch/finally`, and `return () => controller.abort()`.
