import { Suspense, lazy } from 'react';
import { Route, Routes } from 'react-router';
import { GallerySkeleton } from './components/GallerySkeleton';
import { PhotoGalleryLayout } from './components/PhotoGalleryLayout';
import { PhotoGrid } from './components/PhotoGrid';

const EvidenceDetail = lazy(() => import('./components/EvidenceDetail'));

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<PhotoGalleryLayout />}>
        <Route index element={<PhotoGrid />} />
        <Route
          path="evidence/:id"
          element={
            <Suspense fallback={<GallerySkeleton label="Loading exhibit dossier" />}>
              <EvidenceDetail />
            </Suspense>
          }
        />
        <Route
          path="*"
          element={
            <section className="not-found" role="alert">
              <h2>404: Page Not Found</h2>
              <p>The requested gallery route does not exist.</p>
            </section>
          }
        />
      </Route>
    </Routes>
  );
}
