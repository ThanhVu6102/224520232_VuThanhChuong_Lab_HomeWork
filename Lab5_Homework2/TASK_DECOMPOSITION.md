# TASK DECOMPOSITION — LAB 5 HW2

1. **Agent Discovery:** Author `public/llms.txt` (endpoints, rate limits, mutation consent policy) and `public/robots.txt`.
2. **WebMCP Toolkit & Injection Defense:** Implement `src/agent/webmcpRegistry.ts` with `zod` schemas, prompt-injection sanitizer, read-only `queryEvidenceTelemetry` & `compareBanTimeline`, and consent-gated `draftCommunityAppeal`.
3. **React Hook & Dual-Interface UI:** Build `src/hooks/useWebMcpCopilot.ts` (`useEffect` register/unregister lifecycle) and `src/App.tsx` with CSS Modules + `lucide-react` + interactive Human-in-the-Loop Consent Modal.
4. **Verification:** Vitest suite verifying tool registration, unmount `unregisterTool`, Zod rejection on malformed payloads, prompt-injection sanitization, and consent gate blocking silent mutations.
