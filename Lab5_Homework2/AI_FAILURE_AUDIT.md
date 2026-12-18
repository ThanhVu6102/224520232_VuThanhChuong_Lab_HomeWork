# AI FAILURE MODE AUDIT — LAB 5 HW2

## Defect 1: Unguarded Autonomous Agent Mutation
- **AI Output:** Registered `draftCommunityAppeal` executing `stageAppealPayload()` directly inside `execute()` without calling `client.requestUserInteraction()`.
- **Root Cause:** Treated browser AI tool calls as trusted user clicks, enabling prompt-injection payloads in chat messages to silently mutate appeal state.
- **Verified Manual Fix:** Enforced `const confirmed = await client.requestUserInteraction({ type: 'confirm', reason: ... })` and aborted with an error whenever `!confirmed`.

## Defect 2: Ghost Tool Leaks & Missing `navigator.modelContext` Guard
- **AI Output:** Called `navigator.modelContext.registerTool()` at module top-level without checking `'modelContext' in navigator` or returning `unregisterTool()` in `useEffect`.
- **Root Cause:** Crashes browsers without WebMCP support and leaves stale closures registered after component unmount.
- **Verified Manual Fix:** Wrapped registration in `useEffect` guarded by `if (!('modelContext' in navigator)) return;` and returned cleanup calling `unregisterTool` for all 3 tools.

## Defect 3: Deprecated `styled-components` & `phosphor-react`
- **AI Output:** Imported `styled-components` and `phosphor-react` in React 19.
- **Root Cause:** Legacy UI packages cause React 19 peer dependency conflicts and extra runtime CSS-in-JS overhead.
- **Verified Manual Fix:** Replaced with CSS Modules (`CopilotWorkspace.module.css`) and `lucide-react`.
