# PROJECT RULES: LAB 5 HW2 — AGENTIC WEBMCP EVIDENCE & CHAT COPILOT

## 1. Hard Constraints
- **3 Typed WebMCP Tools (`navigator.modelContext.registerTool`):**
  1. `queryEvidenceTelemetry` (`readOnlyHint: true`)
  2. `compareBanTimeline` (`readOnlyHint: true`)
  3. `draftCommunityAppeal` (`readOnlyHint: false`)
- **Clean Lifecycle & Fallback Guard:** Register in `useEffect`, `unregisterTool()` on unmount, and guard with `'modelContext' in navigator`.
- **Human-in-the-Loop Consent Gate:** Every state-mutating tool MUST await `client.requestUserInteraction(...)` before committing any state change.
- **Input Validation & Prompt-Injection Defense:** Strict `zod` schema validation + sanitization on untrusted chat/agent inputs.
- **Agent Discoverability:** Static `public/llms.txt` and `public/robots.txt`.
- **Modern React 19 UI:** CSS Modules + `lucide-react` (zero `styled-components` or `phosphor-react`).
