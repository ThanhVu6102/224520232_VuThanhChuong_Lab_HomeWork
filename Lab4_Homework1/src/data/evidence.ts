export type EvidenceCategory = 'all' | 'forensics' | 'telemetry' | 'replay' | 'audit';

export interface EvidencePhoto {
  id: string;
  title: string;
  category: Exclude<EvidenceCategory, 'all'>;
  capturedAt: string;
  caseRef: string;
  capturedBy: string;
  sha256: string;
  summary: string;
  imageUrl: string;
  alt: string;
}

function createEvidenceSvg(label: string, code: string, bg: string, fg: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500" viewBox="0 0 800 500">
    <rect width="800" height="500" fill="${bg}"/>
    <rect x="28" y="28" width="744" height="444" rx="14" fill="none" stroke="${fg}" stroke-opacity="0.35" stroke-width="2"/>
    <text x="56" y="96" fill="${fg}" font-family="Segoe UI, Arial, sans-serif" font-size="22" font-weight="700" letter-spacing="3">${code}</text>
    <text x="56" y="265" fill="#ffffff" font-family="Segoe UI, Arial, sans-serif" font-size="38" font-weight="700">${label}</text>
    <line x1="56" y1="305" x2="320" y2="305" stroke="${fg}" stroke-width="4"/>
    <text x="56" y="425" fill="#d1d5db" font-family="Consolas, monospace" font-size="18">VERIFIED EVIDENCE FRAME · 800x500 · CLS-LOCKED</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export const CATEGORIES: { id: EvidenceCategory; label: string }[] = [
  { id: 'all', label: 'All Evidence' },
  { id: 'forensics', label: 'Forensics' },
  { id: 'telemetry', label: 'Telemetry' },
  { id: 'replay', label: 'Match Replay' },
  { id: 'audit', label: 'Audit Logs' },
];

export const EVIDENCE_PHOTOS: EvidencePhoto[] = [
  {
    id: 'ev-01',
    title: 'Server Tick Packet Capture #14',
    category: 'forensics',
    capturedAt: '2026-10-12T14:22:08Z',
    caseRef: 'CASE-2026-014',
    capturedBy: 'S3T Forensics Bot',
    sha256: 'a94a8fe5ccb19ba61c4c0873d391e987',
    summary: 'Raw packet inspection capturing 128-tick input cadence across consecutive frames.',
    imageUrl: createEvidenceSvg('Server Tick Capture #14', 'FORENSICS // EV-01', '#0f172a', '#38bdf8'),
    alt: 'Forensic packet timing capture diagram for exhibit EV-01',
  },
  {
    id: 'ev-02',
    title: 'Hardware Bus Integrity Snapshot',
    category: 'forensics',
    capturedAt: '2026-10-12T15:05:41Z',
    caseRef: 'CASE-2026-014',
    capturedBy: 'Referee Desk 02',
    sha256: '4e07408562bedb8b60ce05c1decfe3ad',
    summary: 'USB HID polling rate verification recorded directly from tournament stage rig.',
    imageUrl: createEvidenceSvg('Hardware Bus Snapshot', 'FORENSICS // EV-02', '#1e293b', '#818cf8'),
    alt: 'Hardware bus verification snapshot for exhibit EV-02',
  },
  {
    id: 'ev-03',
    title: 'Input Latency Histogram (Round 9)',
    category: 'telemetry',
    capturedAt: '2026-10-13T09:11:19Z',
    caseRef: 'CASE-2026-019',
    capturedBy: 'Telemetry Collector',
    sha256: '6b86b273ff34fce19d6b804eff5a3f57',
    summary: 'Sub-millisecond delta distribution between mouse click and server registration.',
    imageUrl: createEvidenceSvg('Input Latency Histogram', 'TELEMETRY // EV-03', '#064e3b', '#34d399'),
    alt: 'Input latency telemetry histogram for exhibit EV-03',
  },
  {
    id: 'ev-04',
    title: 'Frame-by-Frame Sightline Overlay',
    category: 'replay',
    capturedAt: '2026-10-13T11:47:02Z',
    caseRef: 'CASE-2026-019',
    capturedBy: 'Broadcast Observer',
    sha256: 'd4735e3a265e16eee03f59718b9b5d03',
    summary: 'Synchronized spectator POV frame comparing player crosshairs against smoke occlusion.',
    imageUrl: createEvidenceSvg('Sightline Replay Overlay', 'REPLAY // EV-04', '#3b0764', '#e879f9'),
    alt: 'Match replay sightline overlay frame for exhibit EV-04',
  },
  {
    id: 'ev-05',
    title: 'Client Memory Allocation Timeline',
    category: 'telemetry',
    capturedAt: '2026-10-14T08:30:00Z',
    caseRef: 'CASE-2026-021',
    capturedBy: 'Anti-Cheat Daemon',
    sha256: 'ef2d127de37b942baad06145e54b0c61',
    summary: 'Process heap profile verifying zero unauthorized injected modules during match play.',
    imageUrl: createEvidenceSvg('Memory Allocation Graph', 'TELEMETRY // EV-05', '#172554', '#60a5fa'),
    alt: 'Client memory allocation timeline chart for exhibit EV-05',
  },
  {
    id: 'ev-06',
    title: 'Chain-of-Custody Audit Trail',
    category: 'audit',
    capturedAt: '2026-10-14T16:18:55Z',
    caseRef: 'CASE-2026-021',
    capturedBy: 'Tribunal Registrar',
    sha256: '7902699be42c8a8e46fbbb4501726517',
    summary: 'Signed timestamp log confirming untouched archive transfer from stage server to tribunal.',
    imageUrl: createEvidenceSvg('Chain-of-Custody Audit', 'AUDIT // EV-06', '#451a03', '#fbbf24'),
    alt: 'Chain of custody verification audit exhibit EV-06',
  },
];
