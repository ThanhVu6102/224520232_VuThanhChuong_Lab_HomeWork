import { useEffect, useState } from 'react';

export interface SubmittedAppeal {
  appealId: string;
  playerId: string;
  caseCode: string;
  appellantName: string;
  evidenceUrl: string;
  rationale: string;
  submittedAt: string;
  persistedToApi: boolean;
}

export function useAppeals(playerId: string | undefined, enableFetch = true) {
  const [appeals, setAppeals] = useState<SubmittedAppeal[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!playerId || !enableFetch) {
      setAppeals([]);
      return;
    }

    const controller = new AbortController();
    setLoading(true);

    async function fetchAppeals() {
      try {
        const res = await fetch(`/api/appeals/${encodeURIComponent(playerId!)}`, {
          signal: controller.signal,
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = (await res.json()) as Omit<SubmittedAppeal, 'persistedToApi'>[];
        if (!controller.signal.aborted && Array.isArray(data)) {
          setAppeals(data.map((item) => ({ ...item, persistedToApi: true })));
        }
      } catch {
        if (!controller.signal.aborted) {
          setAppeals([]);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void fetchAppeals();
    return () => controller.abort();
  }, [playerId, enableFetch]);

  const submitAppeal = async (payload: {
    playerId: string;
    caseCode: string;
    appellantName: string;
    evidenceUrl: string;
    rationale: string;
  }): Promise<SubmittedAppeal> => {
    if (enableFetch) {
      try {
        const res = await fetch('/api/appeals', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        if (res.ok) {
          const saved = (await res.json()) as Omit<SubmittedAppeal, 'persistedToApi'>;
          const record: SubmittedAppeal = { ...saved, persistedToApi: true };
          setAppeals((prev) => [record, ...prev]);
          return record;
        }
      } catch {
        // Fall through to local record when backend server is offline
      }
    }

    const localRecord: SubmittedAppeal = {
      appealId:
        typeof crypto !== 'undefined' && 'randomUUID' in crypto
          ? crypto.randomUUID()
          : `local-${Date.now()}`,
      ...payload,
      submittedAt: new Date().toISOString(),
      persistedToApi: false,
    };
    setAppeals((prev) => [localRecord, ...prev]);
    return localRecord;
  };

  return { appeals, loading, submitAppeal };
}
