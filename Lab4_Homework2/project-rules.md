# PROJECT RULES: LAB 4 HW2 — FULL-STACK CARD-SWIPE DECK ('HEN HO NHUNG KHONG YEU')

## 1. Frontend Hard Constraints
- **Dual Keyboard & Pointer Listeners:** Deck MUST handle `ArrowLeft` (PASS), `ArrowRight` (LIKE), `ArrowUp` (SUPER_LIKE), `Backspace` (LIFO undo) on keyboard AND pointer drag gestures (`dx > 50`, `dx < -50`, `dy < -50`) with accessible icon/action buttons (`aria-label`).
- **LIFO Undo Stack:** Swiped actions are stored in an immutable `history` stack; Undo pops the latest entry (`prev.slice(0, -1)`) restoring the exact previous card.
- **Asymmetric Score Derived State:** Total score (`LIKE: +10`, `SUPER_LIKE: +20`, `PASS: -5`) and deck metrics MUST be derived synchronously during render from `history` (`history.reduce(...)`) — ZERO `useEffect` score synchronization.
- **AbortController Fetching:** Profile fetches MUST use `AbortController` with `signal.aborted` guards (never `didCancel` boolean flags).

## 2. Backend Hard Constraints (Express + Mongoose 8)
- **Zero Hardcoded Secrets:** Guard startup with `if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI missing')`. Provide `.env.example`.
- **Modern Mongoose 8:** Call `await mongoose.connect(process.env.MONGODB_URI)` with ZERO deprecated flags (`useNewUrlParser`, `useUnifiedTopology` forbidden) and ZERO Mongoose 5 callbacks.
- **Optimized & Validated Endpoints:** `GET /api/profiles` uses `.lean()`, `POST /api/swipe` validates input and wraps `Swipe.create()` in `try/catch`, returning `201` or `400`.
