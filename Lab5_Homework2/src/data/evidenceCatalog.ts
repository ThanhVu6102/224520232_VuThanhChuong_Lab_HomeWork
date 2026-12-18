export interface EvidenceRecord {
  reelId: string;
  player: 'Himass' | 'TanVuu';
  stage: string;
  fps: number;
  verticalRecoilDeg: number;
  syncOffsetMs: number;
  serverBanTimestampIso: string;
  handcamProofTimestampIso: string;
  verdict: 'NOMINAL' | 'MARGINAL' | 'DESYNC';
}

export const EVIDENCE_CATALOG: EvidenceRecord[] = [
  {
    reelId: 'reel-himass-01',
    player: 'Himass',
    stage: 'PGS Group Stage',
    fps: 60.0,
    verticalRecoilDeg: 14.2,
    syncOffsetMs: 0,
    serverBanTimestampIso: '2026-09-23T14:22:10Z',
    handcamProofTimestampIso: '2026-09-23T14:22:10Z',
    verdict: 'NOMINAL',
  },
  {
    reelId: 'reel-tanvuu-01',
    player: 'TanVuu',
    stage: 'PGS Grand Finals',
    fps: 59.7,
    verticalRecoilDeg: 16.8,
    syncOffsetMs: 2,
    serverBanTimestampIso: '2026-09-23T14:25:44Z',
    handcamProofTimestampIso: '2026-09-23T14:25:44Z',
    verdict: 'NOMINAL',
  },
];
