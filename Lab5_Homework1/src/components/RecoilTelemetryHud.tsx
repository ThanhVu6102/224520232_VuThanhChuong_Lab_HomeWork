import { useMemo } from 'react';

export interface TelemetryMetrics {
  fps: number;
  verticalRecoilDeg: number;
  syncOffsetMs: number;
}

const ZONE_BASELINES: Record<string, number> = {
  'SEA-PGS': 14.0,
  'APAC-LAN': 15.5,
  'VN-LOCAL': 12.0,
};

export function calcZoneDelta(verticalRecoilDeg: number, zone: string): number {
  const baseline = ZONE_BASELINES[zone] ?? 14.0;
  return Number((verticalRecoilDeg - baseline).toFixed(2));
}

export function getTelemetryBadgeState(fps: number): 'NOMINAL' | 'MARGINAL' | 'DESYNC' {
  if (fps >= 59.4) return 'NOMINAL';
  if (fps >= 55) return 'MARGINAL';
  return 'DESYNC';
}

export function RecoilTelemetryHud({
  telemetry,
  zone,
  tickerText,
}: {
  telemetry: TelemetryMetrics;
  zone: string;
  tickerText: string;
}) {
  const { fps, verticalRecoilDeg, syncOffsetMs } = telemetry;

  const regionalVariance = useMemo(
    () => calcZoneDelta(verticalRecoilDeg, zone),
    [verticalRecoilDeg, zone]
  );

  const badgeState = getTelemetryBadgeState(fps);

  return (
    <div className="hud-overlay-canvas" aria-label="Recoil Telemetry HUD">
      <div className="hud-metrics-row">
        <span className={`hud-badge hud-badge-${badgeState.toLowerCase()}`}>
          {badgeState}
        </span>
        <span className="hud-metric">fps: {fps.toFixed(1)}</span>
        <span className="hud-metric">verticalRecoilDeg: {verticalRecoilDeg.toFixed(1)}°</span>
        <span className="hud-metric">syncOffset: {syncOffsetMs}ms</span>
        <span className="hud-metric">
          zoneDelta ({zone}): {regionalVariance >= 0 ? `+${regionalVariance}` : regionalVariance}°
        </span>
      </div>

      <div className="ticker-viewport" aria-label="Telemetry marquee">
        <div className="ticker-track">
          <span>{tickerText}</span>
          <span aria-hidden="true">{tickerText}</span>
        </div>
      </div>
    </div>
  );
}
