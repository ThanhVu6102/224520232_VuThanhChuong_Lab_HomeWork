import { NavLink, Outlet } from 'react-router';
import { PLAYER_DOSSIERS } from '../data/dossiers';
import './FairPlayAppealPortal.css';

export function FairPlayAppealPortal() {
  return (
    <div className="tribunal-shell">
      <header className="tribunal-header">
        <div>
          <span className="tribunal-header__eyebrow">UIT-S3T · Lab 4 Homework 3</span>
          <h1 className="tribunal-header__title">Esports Fair-Play Appeal Tribunal</h1>
          <p className="tribunal-header__subtitle">
            Himass &amp; TanVuu Case Study · Multi-Route Dossiers · Synchronous Context Form ·
            Zero-Drift SLA Timer
          </p>
        </div>
      </header>

      <div className="tribunal-grid">
        <aside className="tribunal-sidebar" aria-label="Player case dossiers">
          <h2 className="tribunal-sidebar__heading">Active Dossiers</h2>
          <nav className="dossier-nav" aria-label="Dossier navigation">
            {PLAYER_DOSSIERS.map((dossier) => (
              <NavLink
                key={dossier.id}
                to={`/dossier/${dossier.id}`}
                className={({ isActive }) =>
                  isActive ? 'dossier-nav__link dossier-nav__link--active' : 'dossier-nav__link'
                }
              >
                <span className="dossier-nav__name">{dossier.name}</span>
                <span className="dossier-nav__meta">
                  {dossier.team} · {dossier.caseCode}
                </span>
              </NavLink>
            ))}
          </nav>
        </aside>

        <main className="tribunal-main">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
