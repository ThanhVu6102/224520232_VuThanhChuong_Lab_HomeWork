# PROJECT RULES: LAB 4 HW1 — PHOTO & EVIDENCE GALLERY SPA

## 1. Hard Constraints
- **React Router v7 Only:** Use `react-router` (`<Routes>`, `<Route>`, `<Outlet />`, `<NavLink className={({ isActive }) => ...}>`, `useParams`, `useSearchParams`). Legacy v5 `<Switch>`, `<Redirect>`, `exact`, and `activeClassName` are forbidden.
- **URL-Driven Deep Linking:** Category filter (`?category=`) and active lightbox photo (`?photoId=`) MUST derive directly from `useSearchParams()` so URLs are shareable and reload-safe.
- **Native HTML5 `<dialog>` Lightbox:** Modal views MUST use native `<dialog>` with `.showModal()` / `.close()` (focus trap, Escape handling, backdrop) synced to `?photoId=`.
- **Zero Layout Shift (CLS = 0):** Route-level lazy loading (`React.lazy` + `<Suspense>`) MUST render dimension-matched skeletons with `aria-busy="true"` and `aria-live="polite"`, and every image must carry explicit dimensions.
- **WCAG 2.2 AA Accessibility:** High contrast (`>= 4.5:1`), visible `:focus-visible` indicators, `aria-label` on every icon-only control, semantic `<dl>/<dt>/<dd>` metadata, zero `axe-core` violations.

## 2. Code Hygiene
- Strict TypeScript (`strict: true`, zero `any`, default JS parameters instead of `defaultProps`).
- Native CSS Grid & `@media` queries (no `react-media` or legacy UI kits).
- Zero `useEffect` derived-state waterfalls (filtering and active selection are computed synchronously during render).
