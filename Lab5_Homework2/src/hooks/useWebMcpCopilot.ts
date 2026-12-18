import { useEffect, useMemo } from 'react';
import {
  buildWebMcpTools,
  type DraftAppealPayload,
  type ModelContextLike,
  type WebMcpClient,
} from '../agent/webmcpRegistry';

declare global {
  interface Navigator {
    modelContext?: ModelContextLike;
  }
}

export function useWebMcpCopilot({
  onAppealDrafted,
  fallbackClient,
}: {
  onAppealDrafted: (draft: DraftAppealPayload) => void;
  fallbackClient: WebMcpClient;
}) {
  const tools = useMemo(
    () => buildWebMcpTools({ onAppealDrafted, fallbackClient }),
    [onAppealDrafted, fallbackClient]
  );

  const isNativeSupported = typeof navigator !== 'undefined' && 'modelContext' in navigator;

  useEffect(() => {
    if (!('modelContext' in navigator) || !navigator.modelContext) {
      return;
    }

    const ctx = navigator.modelContext;
    for (const tool of tools) {
      ctx.registerTool(tool);
    }

    return () => {
      for (const tool of tools) {
        ctx.unregisterTool(tool.name);
      }
    };
  }, [tools]);

  return { tools, isNativeSupported };
}
