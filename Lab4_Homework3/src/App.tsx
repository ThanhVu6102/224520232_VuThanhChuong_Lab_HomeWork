import { Navigate, Route, Routes } from 'react-router';
import { DossierView } from './components/DossierView';
import { FairPlayAppealPortal } from './components/FairPlayAppealPortal';

export interface AppProps {
  enableNetwork?: boolean;
}

export default function App({ enableNetwork = true }: AppProps) {
  return (
    <Routes>
      <Route path="/" element={<FairPlayAppealPortal />}>
        <Route index element={<Navigate to="/dossier/himass" replace />} />
        <Route
          path="dossier/:playerID"
          element={<DossierView enableNetwork={enableNetwork} />}
        />
        <Route
          path="*"
          element={
            <section className="not-found" role="alert">
              <h2>404: Tribunal Route Not Found</h2>
              <p>Select a valid player dossier from the left sidebar.</p>
            </section>
          }
        />
      </Route>
    </Routes>
  );
}
