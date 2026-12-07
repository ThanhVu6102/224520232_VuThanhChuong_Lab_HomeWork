import { useMemo } from 'react';
import { Link, useParams } from 'react-router';
import {
  PLAYER_DOSSIERS,
  computeDisproportionalityMatrix,
} from '../data/dossiers';
import { useAppealSlaTimer } from '../hooks/useAppealSlaTimer';
import { useAppeals } from '../hooks/useAppeals';
import { AppealForm } from './AppealForm';

export interface DossierViewProps {
  enableNetwork?: boolean;
}

export function DossierView({ enableNetwork = true }: DossierViewProps) {
  const { playerID } = useParams();
  const normalizedId = playerID?.toLowerCase();
  const dossier = PLAYER_DOSSIERS.find((item) => item.id === normalizedId) ?? null;

  const sla = useAppealSlaTimer(
    dossier?.slaDeadlineMs ?? Date.now(),
    enableNetwork ? '/api/clock' : null,
  );
  const { appeals, loading, submitAppeal } = useAppeals(dossier?.id, enableNetwork);

  const matrix = useMemo(
    () => (dossier ? computeDisproportionalityMatrix(dossier) : null),
    [dossier],
  );

  if (!dossier || !matrix) {
    return (
      <section className="not-found" role="alert">
        <h2>404: Player Dossier Not Found</h2>
        <p>No tribunal dossier exists for &ldquo;{playerID}&rdquo;.</p>
        <Link to="/dossier/himass">Open Himass Dossier</Link>
      </section>
    );
  }

  return (
    <div className="dossier-stack">
      <section className="sla-banner" aria-label="Appeal SLA window">
        <div>
          <span className="sla-banner__eyebrow">Zero-Drift Appeal SLA Countdown</span>
          <h2 className="sla-banner__title">
            {dossier.name} — {dossier.caseCode}
          </h2>
        </div>
        <div
          className={`sla-timer${sla.isExpired ? ' sla-timer--expired' : ''}`}
          role="timer"
          aria-live="off"
        >
          {sla.isExpired ? 'SLA EXPIRED' : sla.formatted}
        </div>
      </section>

      <section className="dossier-card" aria-labelledby="dossier-meta-heading">
        <h3 id="dossier-meta-heading">Case Dossier Metadata</h3>
        <p className="dossier-card__summary">{dossier.summary}</p>
        <dl className="dossier-dl">
          <div className="dossier-dl__row">
            <dt>Player</dt>
            <dd>{dossier.name}</dd>
          </div>
          <div className="dossier-dl__row">
            <dt>Team</dt>
            <dd>{dossier.team}</dd>
          </div>
          <div className="dossier-dl__row">
            <dt>Title</dt>
            <dd>{dossier.game}</dd>
          </div>
          <div className="dossier-dl__row">
            <dt>Cited Offense</dt>
            <dd>{dossier.offense}</dd>
          </div>
          <div className="dossier-dl__row">
            <dt>Imposed Ban</dt>
            <dd>{dossier.imposedBanMonths} months</dd>
          </div>
          <div className="dossier-dl__row">
            <dt>Precedent Median</dt>
            <dd>{dossier.precedentMedianMonths} months</dd>
          </div>
        </dl>
      </section>

      <section className="matrix-card" aria-labelledby="matrix-heading">
        <div className="matrix-card__header">
          <h3 id="matrix-heading">Disproportionality Derived Matrix</h3>
          <span className={`verdict-badge verdict-badge--${matrix.verdictTier.toLowerCase()}`}>
            {matrix.verdictTier}
          </span>
        </div>
        <dl className="matrix-grid">
          <div className="matrix-cell">
            <dt>Expected Ban (Mitigated)</dt>
            <dd>{matrix.expectedBanMonths} mo</dd>
          </div>
          <div className="matrix-cell">
            <dt>Disproportionality Ratio</dt>
            <dd>{matrix.disproportionalityRatio}x</dd>
          </div>
          <div className="matrix-cell">
            <dt>Excess Penalty</dt>
            <dd>+{matrix.excessMonths} mo</dd>
          </div>
        </dl>
      </section>

      <AppealForm
        key={dossier.id}
        dossier={dossier}
        disabled={sla.isExpired}
        onSubmitAppeal={submitAppeal}
      />

      <section className="appeals-log" aria-labelledby="appeals-log-heading">
        <h3 id="appeals-log-heading">Filed Appeals ({appeals.length})</h3>
        {loading ? (
          <p role="status">Loading filed appeals…</p>
        ) : appeals.length === 0 ? (
          <p className="appeals-log__empty">No appeals filed yet for {dossier.name}.</p>
        ) : (
          <ul className="appeals-list">
            {appeals.map((item) => (
              <li key={item.appealId} className="appeals-list__item">
                <strong>{item.appellantName}</strong> · <code>{item.caseCode}</code>
                <p>{item.rationale}</p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
