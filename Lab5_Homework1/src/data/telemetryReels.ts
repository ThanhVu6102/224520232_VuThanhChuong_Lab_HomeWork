export interface TelemetryReelItem {
  _id: string;
  title: string;
  videoUrl: string;
  player: 'Himass' | 'TanVuu';
  stage: string;
  zone: string;
  fps: number;
  verticalRecoilDeg: number;
  syncOffsetMs: number;
  banTimestampIso: string;
  endorsements: number;
}

export const BAN_TIMELINE_CASE_FACTS = {
  incidentDate: '2026-09-23',
  sanctionIssuedUtc: '2026-09-23T14:40:00Z',
  viewershipDropPct: 66,
  summary:
    'KRAFTON PGS sanctions issued Sept 23, 2026; 60fps handcam POV telemetry demonstrates human micro-recoil compensation within 0-14ms sync tolerance.',
};

export const INITIAL_REELS: TelemetryReelItem[] = [
  {
    _id: '66f1a0000000000000000101',
    title: 'Himass M416 Spray — 60fps Handcam vs Server Tick (PGS Group Stage)',
    videoUrl: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4',
    player: 'Himass',
    stage: 'PGS Group Stage',
    zone: 'SEA-PGS',
    fps: 60.0,
    verticalRecoilDeg: 14.2,
    syncOffsetMs: 0,
    banTimestampIso: '2026-09-23T14:22:10Z',
    endorsements: 142,
  },
  {
    _id: '66f1a0000000000000000102',
    title: 'TanVuu Beryl 6x Micro-Adjustment — Handcam Telemetry Proof',
    videoUrl: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4',
    player: 'TanVuu',
    stage: 'PGS Grand Finals',
    zone: 'APAC-LAN',
    fps: 59.7,
    verticalRecoilDeg: 16.8,
    syncOffsetMs: 2,
    banTimestampIso: '2026-09-23T14:25:44Z',
    endorsements: 118,
  },
  {
    _id: '66f1a0000000000000000103',
    title: 'Himass AUG Miramar Ridge — Frame Jitter Audit',
    videoUrl: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4',
    player: 'Himass',
    stage: 'PGS Grand Finals',
    zone: 'SEA-PGS',
    fps: 57.2,
    verticalRecoilDeg: 15.1,
    syncOffsetMs: 14,
    banTimestampIso: '2026-09-23T14:30:02Z',
    endorsements: 64,
  },
  {
    _id: '66f1a0000000000000000104',
    title: 'TanVuu Mini-14 Erangel — Low-FPS Desync Flagged Segment',
    videoUrl: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4',
    player: 'TanVuu',
    stage: 'PGS Qualifiers',
    zone: 'VN-LOCAL',
    fps: 52.4,
    verticalRecoilDeg: 11.4,
    syncOffsetMs: 42,
    banTimestampIso: '2026-09-23T14:38:19Z',
    endorsements: 49,
  },
];
