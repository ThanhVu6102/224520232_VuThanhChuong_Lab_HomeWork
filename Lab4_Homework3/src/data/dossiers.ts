export interface PlayerDossier {
  id: 'himass' | 'tanvuu';
  name: string;
  team: string;
  game: string;
  caseCode: string;
  offense: string;
  offenseSeverityScore: number; // 1 - 10
  imposedBanMonths: number;
  precedentMedianMonths: number;
  mitigatingFactors: number; // 0 - 5
  slaDeadlineMs: number;
  summary: string;
}

export interface DisproportionalityMatrix {
  expectedBanMonths: number;
  disproportionalityRatio: number;
  excessMonths: number;
  verdictTier: 'PROPORTIONATE' | 'ELEVATED' | 'DISPROPORTIONATE';
}

const HOUR_MS = 3_600_000;

export const PLAYER_DOSSIERS: PlayerDossier[] = [
  {
    id: 'himass',
    name: 'Himass',
    team: 'CERBERUS Esports',
    game: 'PUBG Esports',
    caseCode: 'FP-2026-HIMASS',
    offense: 'Unapproved stage peripheral macro check discrepancy',
    offenseSeverityScore: 4,
    imposedBanMonths: 12,
    precedentMedianMonths: 3,
    mitigatingFactors: 3,
    slaDeadlineMs: Date.now() + 6 * HOUR_MS,
    summary:
      'First-time procedural infraction with immediate full hardware surrender and clean match telemetry.',
  },
  {
    id: 'tanvuu',
    name: 'TanVuu',
    team: 'The Expendables',
    game: 'PUBG Esports',
    caseCode: 'FP-2026-TANVUU',
    offense: 'Post-match broadcast comms sportsmanship violation',
    offenseSeverityScore: 5,
    imposedBanMonths: 9,
    precedentMedianMonths: 4,
    mitigatingFactors: 2,
    slaDeadlineMs: Date.now() + 4 * HOUR_MS,
    summary:
      'Verbal misconduct during lobby transition; no competitive integrity or gameplay manipulation found.',
  },
];

export function computeDisproportionalityMatrix(
  dossier: PlayerDossier,
): DisproportionalityMatrix {
  const mitigationDiscount = Math.min(0.45, dossier.mitigatingFactors * 0.1);
  const severityFactor = dossier.offenseSeverityScore / 5;
  const expectedBanMonths = Number(
    Math.max(1, dossier.precedentMedianMonths * severityFactor * (1 - mitigationDiscount)).toFixed(1),
  );
  const disproportionalityRatio = Number(
    (dossier.imposedBanMonths / expectedBanMonths).toFixed(2),
  );
  const excessMonths = Number(
    Math.max(0, dossier.imposedBanMonths - expectedBanMonths).toFixed(1),
  );

  const verdictTier: DisproportionalityMatrix['verdictTier'] =
    disproportionalityRatio >= 2.0
      ? 'DISPROPORTIONATE'
      : disproportionalityRatio >= 1.35
        ? 'ELEVATED'
        : 'PROPORTIONATE';

  return {
    expectedBanMonths,
    disproportionalityRatio,
    excessMonths,
    verdictTier,
  };
}
