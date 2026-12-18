# AI FAILURE MODE AUDIT — LAB 5 HW1

## Defect 1: Read-Modify-Write Race Condition on Reel Endorsements
- **AI Output:** `const reel = await EvidenceReel.findById(id); reel.endorsements += 1; await reel.save();` with `likes: String`.
- **Root Cause:** Non-atomic read-modify-write loses concurrent increments under parallel clicks, and `String` type breaks numeric sorting/incrementing.
- **Verified Manual Fix:** Enforced `endorsements: { type: Number, default: 0, min: 0 }` in `server/models/EvidenceReel.js` and atomic `EvidenceReel.findByIdAndUpdate(id, { $inc: { endorsements: 1 } }, { new: true, runValidators: true })` guarded by `AppealSignature` unique index (`E11000` -> `409 Conflict`).

## Defect 2: Secondary `useEffect` Pagination & Filter Cascade
- **AI Output:** Stored `filteredClips` and `visibleClips` in `useState("")` and synced them with two `useEffect` hooks.
- **Root Cause:** `useState("")` causes `.slice` / `.map` crashes on initial render and secondary `useEffect` triggers extra render passes.
- **Verified Manual Fix:** Replaced with pure `useMemo` derivation inside `src/components/EvidenceGrid.tsx` and stable `key={item._id}` mapping.

## Defect 3: Deprecated `react-ticker` & Unhandled `video.play()` Promise
- **AI Output:** Imported unmaintained `react-ticker` and called `videoRef.current.play()` without `.catch()`.
- **Root Cause:** `react-ticker` fails under React 19 peer dependencies, and unmuted autoplay throws unhandled promise rejections in modern browsers.
- **Verified Manual Fix:** Replaced with GPU-accelerated CSS `@keyframes marquee` (`translate3d` + `prefers-reduced-motion`) and `videoRef.current?.play().catch(() => setMuted(true))` inside `IntersectionObserver({ threshold: 0.75 })`.
