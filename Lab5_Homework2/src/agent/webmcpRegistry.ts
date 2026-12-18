import { z } from 'zod';
import { EVIDENCE_CATALOG, type EvidenceRecord } from '../data/evidenceCatalog';

export interface WebMcpClient {
  requestUserInteraction: (options: {
    type?: 'confirm';
    reason: string;
    prompt?: string;
  }) => Promise<boolean>;
}

export interface WebMcpToolDefinition<TInput = Record<string, unknown>, TOutput = unknown> {
  name: string;
  description: string;
  inputSchema: Record<string, unknown>;
  readOnlyHint: boolean;
  execute: (params: TInput, client?: WebMcpClient) => Promise<TOutput>;
}

export interface ModelContextLike {
  registerTool: (tool: WebMcpToolDefinition<any, any>) => void;
  unregisterTool: (name: string) => void;
  requestUserInteraction?: WebMcpClient['requestUserInteraction'];
}

export interface DraftAppealPayload {
  id: string;
  reelId: string;
  player: 'Himass' | 'TanVuu';
  appealSummary: string;
  createdAt: string;
}

const QueryTelemetrySchema = z.object({
  reelId: z.string().min(1).max(64).optional(),
  player: z.enum(['Himass', 'TanVuu']).optional(),
});

const CompareTimelineSchema = z.object({
  reelId: z.string().min(1).max(64),
});

const DraftAppealSchema = z.object({
  reelId: z.string().min(1).max(64),
  player: z.enum(['Himass', 'TanVuu']),
  appealSummary: z.string().min(10).max(500),
});

const INJECTION_PATTERNS = [
  /ignore\s+(all\s+)?previous\s+instructions/gi,
  /<\s*script[^>]*>.*?<\s*\/\s*script\s*>/gis,
  /<\|im_start\|>|<\|im_end\|>/gi,
  /\bsystem\s*:\s*/gi,
];

export function sanitizeAgentText(raw: string): string {
  let cleaned = raw.replace(/[\u0000-\u001F\u007F]/g, ' ');
  for (const pattern of INJECTION_PATTERNS) {
    cleaned = cleaned.replace(pattern, '[REDACTED_DIRECTIVE]');
  }
  return cleaned.trim();
}

export function buildWebMcpTools({
  onAppealDrafted,
  fallbackClient,
}: {
  onAppealDrafted: (draft: DraftAppealPayload) => void;
  fallbackClient?: WebMcpClient;
}): WebMcpToolDefinition<any, any>[] {
  const queryEvidenceTelemetry: WebMcpToolDefinition<
    z.infer<typeof QueryTelemetrySchema>,
    EvidenceRecord[]
  > = {
    name: 'queryEvidenceTelemetry',
    description: 'Returns fps stability, vertical weapon recoil & desync telemetry metrics.',
    readOnlyHint: true,
    inputSchema: {
      type: 'object',
      properties: {
        reelId: { type: 'string' },
        player: { type: 'string', enum: ['Himass', 'TanVuu'] },
      },
    },
    execute: async (params) => {
      const parsed = QueryTelemetrySchema.parse(params ?? {});
      return EVIDENCE_CATALOG.filter(
        (item) =>
          (!parsed.reelId || item.reelId === parsed.reelId) &&
          (!parsed.player || item.player === parsed.player)
      );
    },
  };

  const compareBanTimeline: WebMcpToolDefinition<
    z.infer<typeof CompareTimelineSchema>,
    {
      reelId: string;
      serverBanTimestampIso: string;
      handcamProofTimestampIso: string;
      deltaMs: number;
      aligned: boolean;
    }
  > = {
    name: 'compareBanTimeline',
    description: 'Compares official server ban log timestamps against 60fps handcam POV proof.',
    readOnlyHint: true,
    inputSchema: {
      type: 'object',
      required: ['reelId'],
      properties: {
        reelId: { type: 'string' },
      },
    },
    execute: async (params) => {
      const parsed = CompareTimelineSchema.parse(params ?? {});
      const record = EVIDENCE_CATALOG.find((item) => item.reelId === parsed.reelId);
      if (!record) {
        throw new Error(`Evidence reel not found: ${parsed.reelId}`);
      }
      const deltaMs = Math.abs(
        Date.parse(record.serverBanTimestampIso) - Date.parse(record.handcamProofTimestampIso)
      );
      return {
        reelId: record.reelId,
        serverBanTimestampIso: record.serverBanTimestampIso,
        handcamProofTimestampIso: record.handcamProofTimestampIso,
        deltaMs,
        aligned: deltaMs <= 100 && record.syncOffsetMs <= 15,
      };
    },
  };

  const draftCommunityAppeal: WebMcpToolDefinition<
    z.infer<typeof DraftAppealSchema>,
    DraftAppealPayload
  > = {
    name: 'draftCommunityAppeal',
    description: 'Stages a community appeal draft after strict Zod validation and human consent.',
    readOnlyHint: false,
    inputSchema: {
      type: 'object',
      required: ['reelId', 'player', 'appealSummary'],
      properties: {
        reelId: { type: 'string' },
        player: { type: 'string', enum: ['Himass', 'TanVuu'] },
        appealSummary: { type: 'string', minLength: 10, maxLength: 500 },
      },
    },
    execute: async (params, client) => {
      const sanitizedInput = {
        ...params,
        appealSummary:
          typeof params?.appealSummary === 'string'
            ? sanitizeAgentText(params.appealSummary)
            : params?.appealSummary,
      };
      const parsed = DraftAppealSchema.parse(sanitizedInput);

      const consentClient = client ?? fallbackClient;
      if (!consentClient?.requestUserInteraction) {
        throw new Error('Human-in-the-loop consent client is required for mutations');
      }

      const confirmed = await consentClient.requestUserInteraction({
        type: 'confirm',
        reason: `Stage community appeal for ${parsed.player} (${parsed.reelId})`,
        prompt: `Approve staging appeal for ${parsed.player}: "${parsed.appealSummary}"?`,
      });

      if (!confirmed) {
        throw new Error('Action canceled by user consent gate');
      }

      const payload: DraftAppealPayload = {
        id: `appeal-${Date.now()}`,
        reelId: parsed.reelId,
        player: parsed.player,
        appealSummary: parsed.appealSummary,
        createdAt: new Date().toISOString(),
      };
      onAppealDrafted(payload);
      return payload;
    },
  };

  return [queryEvidenceTelemetry, compareBanTimeline, draftCommunityAppeal];
}
