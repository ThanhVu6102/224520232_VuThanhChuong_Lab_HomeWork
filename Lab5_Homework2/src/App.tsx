import { useCallback, useMemo, useRef, useState } from 'react';
import { Bot, Check, FileCheck2, ShieldAlert, Terminal, X } from 'lucide-react';
import type { DraftAppealPayload, WebMcpClient } from './agent/webmcpRegistry';
import styles from './components/CopilotWorkspace.module.css';
import { useWebMcpCopilot } from './hooks/useWebMcpCopilot';

interface PendingConsent {
  reason: string;
  prompt?: string;
}

export default function App() {
  const [drafts, setDrafts] = useState<DraftAppealPayload[]>([]);
  const [toolOutput, setToolOutput] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [reelId, setReelId] = useState('reel-himass-01');
  const [player, setPlayer] = useState<'Himass' | 'TanVuu'>('Himass');
  const [appealSummary, setAppealSummary] = useState(
    '60fps handcam POV confirms 0ms sync offset and natural recoil control.'
  );
  const [pendingConsent, setPendingConsent] = useState<PendingConsent | null>(null);
  const consentResolverRef = useRef<((accepted: boolean) => void) | null>(null);

  const handleAppealDrafted = useCallback((draft: DraftAppealPayload) => {
    setDrafts((prev) => [draft, ...prev]);
  }, []);

  const fallbackClient = useMemo<WebMcpClient>(
    () => ({
      requestUserInteraction: (options) =>
        new Promise<boolean>((resolve) => {
          consentResolverRef.current = resolve;
          setPendingConsent({ reason: options.reason, prompt: options.prompt });
        }),
    }),
    []
  );

  const { tools, isNativeSupported } = useWebMcpCopilot({
    onAppealDrafted: handleAppealDrafted,
    fallbackClient,
  });

  const resolveConsent = (accepted: boolean) => {
    consentResolverRef.current?.(accepted);
    consentResolverRef.current = null;
    setPendingConsent(null);
  };

  const runTool = async (name: string, params: Record<string, unknown>) => {
    setErrorMsg('');
    const tool = tools.find((t) => t.name === name);
    if (!tool) return;
    try {
      const result = await tool.execute(params, fallbackClient);
      setToolOutput(JSON.stringify(result, null, 2));
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Tool execution failed');
    }
  };

  return (
    <div>
      <header>
        <strong>UIT-S3T Agentic WebMCP Evidence & Chat Copilot</strong> —{' '}
        <span>
          navigator.modelContext: {isNativeSupported ? 'Active' : 'Browser Fallback Mode'}
        </span>
      </header>

      <main className={styles.workspace}>
        <section className={styles.panel} aria-label="Registered WebMCP Tools">
          <div className={styles.panelHeader}>
            <Bot size={20} />
            <h1 style={{ margin: 0, fontSize: '1.15rem' }}>WebMCP Tool Suite</h1>
          </div>

          {tools.map((tool) => (
            <div key={tool.name} className={styles.toolCard}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem' }}>
                <strong>{tool.name}</strong>
                <span
                  className={tool.readOnlyHint ? styles.badgeReadOnly : styles.badgeMutating}
                >
                  {tool.readOnlyHint ? 'readOnlyHint: true' : 'mutating (consent required)'}
                </span>
              </div>
              <p style={{ margin: '0.4rem 0 0', fontSize: '0.9rem', color: '#cbd5e1' }}>
                {tool.description}
              </p>
            </div>
          ))}

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
            <button
              type="button"
              className={styles.button}
              onClick={() => runTool('queryEvidenceTelemetry', { player })}
            >
              <Terminal size={16} />
              <span>Run queryEvidenceTelemetry</span>
            </button>
            <button
              type="button"
              className={`${styles.button} ${styles.buttonSecondary}`}
              onClick={() => runTool('compareBanTimeline', { reelId })}
            >
              <FileCheck2 size={16} />
              <span>Run compareBanTimeline</span>
            </button>
          </div>

          {toolOutput && (
            <pre className={styles.outputBox} aria-label="Tool execution result">
              {toolOutput}
            </pre>
          )}
        </section>

        <section className={styles.panel} aria-label="Human-in-the-Loop Appeal Copilot">
          <div className={styles.panelHeader}>
            <ShieldAlert size={20} />
            <h2 style={{ margin: 0, fontSize: '1.15rem' }}>Draft Community Appeal (Consent Gate)</h2>
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="reel-select">Evidence Reel</label>
            <select
              id="reel-select"
              className={styles.select}
              value={reelId}
              onChange={(e) => {
                const next = e.target.value;
                setReelId(next);
                setPlayer(next.includes('tanvuu') ? 'TanVuu' : 'Himass');
              }}
            >
              <option value="reel-himass-01">reel-himass-01 (Himass)</option>
              <option value="reel-tanvuu-01">reel-tanvuu-01 (TanVuu)</option>
            </select>
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="appeal-summary">Appeal Summary</label>
            <textarea
              id="appeal-summary"
              rows={3}
              className={styles.textarea}
              value={appealSummary}
              onChange={(e) => setAppealSummary(e.target.value)}
            />
          </div>

          <button
            type="button"
            className={styles.button}
            onClick={() =>
              runTool('draftCommunityAppeal', { reelId, player, appealSummary })
            }
          >
            Stage Community Appeal
          </button>

          {errorMsg && (
            <p role="alert" style={{ color: '#fca5a5', marginTop: '0.75rem' }}>
              {errorMsg}
            </p>
          )}

          <div style={{ marginTop: '1rem' }}>
            <h3 style={{ fontSize: '1rem', marginBottom: '0.5rem' }}>
              Approved Drafts ({drafts.length})
            </h3>
            {drafts.map((draft) => (
              <div key={draft.id} className={styles.toolCard}>
                <strong>
                  {draft.player} — {draft.reelId}
                </strong>
                <p style={{ margin: '0.35rem 0 0', fontSize: '0.88rem' }}>
                  {draft.appealSummary}
                </p>
              </div>
            ))}
          </div>
        </section>
      </main>

      {pendingConsent && (
        <div
          className={styles.modalBackdrop}
          role="dialog"
          aria-modal="true"
          aria-labelledby="consent-title"
        >
          <div className={styles.modalCard}>
            <h2 id="consent-title" style={{ marginTop: 0, fontSize: '1.1rem' }}>
              Human-in-the-Loop Consent Required
            </h2>
            <p>{pendingConsent.prompt || pendingConsent.reason}</p>
            <div className={styles.modalActions}>
              <button
                type="button"
                className={`${styles.button} ${styles.buttonSecondary}`}
                onClick={() => resolveConsent(false)}
              >
                <X size={16} />
                <span>Reject</span>
              </button>
              <button
                type="button"
                className={styles.button}
                onClick={() => resolveConsent(true)}
              >
                <Check size={16} />
                <span>Approve Mutation</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
