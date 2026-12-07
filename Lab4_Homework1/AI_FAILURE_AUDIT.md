# AI FAILURE MODE AUDIT — LAB 4 HW1

## Defect 1: Wiping Category Filter on `<dialog>` Close
- **AI Output:** `<dialog ref={dialogRef} onClose={() => setSearchParams({})} />`
- **Diagnostic Method:** Manual deep-link verification — filtered to `?category=forensics&photoId=ev-01`, closed modal, and observed `?category=forensics` being erased back to `/`.
- **Refactored Solution:** Cloned current `URLSearchParams`, called `next.delete('photoId')`, and updated with `setSearchParams(next, { replace: true })` so active category filters remain intact when dismissing the lightbox.

## Defect 2: Unlabelled Icon-Only Lightbox Close & Navigation Buttons
- **AI Output:** `<button onClick={closeModal}>✕</button>` without accessible name or focus return handling.
- **Diagnostic Method:** Automated `axe-core` scan in `PhotoGallery.test.tsx` (`button-name` rule violation) and keyboard-only Tab/Escape audit.
- **Refactored Solution:** Added explicit `aria-label` attributes (`"Close evidence lightbox"`, `"Previous evidence"`, `"Next evidence"`), `aria-hidden="true"` on decorative glyphs, and native `<dialog>` focus restoration.

## Defect 3: React Router v5 `<Switch>` Hallucination & Missing `showModal()` Guard
- **AI Output:** Imported `<Switch>` from `react-router-dom` and called `dialogRef.current.showModal()` unconditionally on re-renders, throwing `InvalidStateError` when the dialog was already open.
- **Diagnostic Method:** TypeScript compilation check (`tsc --noEmit`) and rapid `?photoId=` next/prev transitions in DevTools console.
- **Refactored Solution:** Migrated to React Router v7 `<Routes>`/`<Route>`/`<Outlet />` from `react-router` and guarded modal sync with `if (!dialog.open) dialog.showModal()`.
