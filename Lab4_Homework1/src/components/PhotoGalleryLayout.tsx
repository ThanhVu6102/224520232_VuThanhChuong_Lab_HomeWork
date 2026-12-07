import { useEffect, useRef } from 'react';
import { NavLink, Outlet, useSearchParams } from 'react-router';
import { EVIDENCE_PHOTOS } from '../data/evidence';
import './PhotoGalleryLayout.css';

export function PhotoGalleryLayout() {
  const [searchParams, setSearchParams] = useSearchParams();
  const dialogRef = useRef<HTMLDialogElement>(null);

  const selectedPhotoId = searchParams.get('photoId');
  const activeCategory = searchParams.get('category');

  const scopedPhotos =
    activeCategory && activeCategory !== 'all'
      ? EVIDENCE_PHOTOS.filter((item) => item.category === activeCategory)
      : EVIDENCE_PHOTOS;

  const selectedIndex = scopedPhotos.findIndex((item) => item.id === selectedPhotoId);
  const selectedPhoto =
    selectedIndex >= 0
      ? scopedPhotos[selectedIndex]
      : EVIDENCE_PHOTOS.find((item) => item.id === selectedPhotoId) ?? null;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (selectedPhoto) {
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [selectedPhoto]);

  const clearPhotoParam = () => {
    const next = new URLSearchParams(searchParams);
    if (!next.has('photoId')) return;
    next.delete('photoId');
    setSearchParams(next, { replace: true });
  };

  const navigateLightbox = (offset: number) => {
    if (scopedPhotos.length === 0 || selectedIndex < 0) return;
    const nextIndex = (selectedIndex + offset + scopedPhotos.length) % scopedPhotos.length;
    const next = new URLSearchParams(searchParams);
    next.set('photoId', scopedPhotos[nextIndex].id);
    setSearchParams(next);
  };

  return (
    <div className="gallery-shell">
      <a className="skip-link" href="#gallery-main">
        Skip to main content
      </a>

      <header className="gallery-header">
        <div className="gallery-header__brand">
          <h1 className="gallery-header__title">Evidence &amp; Photo Gallery</h1>
          <p className="gallery-header__subtitle">
            React Router v7 deep-linked archive · Native HTML5 &lt;dialog&gt; Lightbox · WCAG 2.2 AA
          </p>
        </div>

        <nav className="gallery-nav" aria-label="Primary navigation">
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              isActive ? 'gallery-nav__link gallery-nav__link--active' : 'gallery-nav__link'
            }
          >
            Gallery
          </NavLink>
          <NavLink
            to="/evidence/ev-01"
            className={({ isActive }) =>
              isActive ? 'gallery-nav__link gallery-nav__link--active' : 'gallery-nav__link'
            }
          >
            Featured Exhibit
          </NavLink>
        </nav>
      </header>

      <main id="gallery-main" className="gallery-main">
        <Outlet />
      </main>

      <dialog
        ref={dialogRef}
        className="lightbox"
        aria-labelledby="lightbox-title"
        onClose={clearPhotoParam}
        onClick={(event) => {
          if (event.target === dialogRef.current) {
            dialogRef.current.close();
          }
        }}
      >
        {selectedPhoto && (
          <div className="lightbox__content">
            <header className="lightbox__header">
              <div>
                <span className="photo-card__badge">{selectedPhoto.category}</span>
                <h2 id="lightbox-title" className="lightbox__title">
                  {selectedPhoto.title}
                </h2>
              </div>
              <button
                type="button"
                className="lightbox__close"
                aria-label="Close evidence lightbox"
                onClick={() => dialogRef.current?.close()}
              >
                <span aria-hidden="true">✕</span>
              </button>
            </header>

            <img
              src={selectedPhoto.imageUrl}
              alt={selectedPhoto.alt}
              width={800}
              height={500}
              className="lightbox__img"
            />

            <p className="lightbox__summary">{selectedPhoto.summary}</p>

            <dl className="evidence-meta evidence-meta--compact">
              <div className="evidence-meta__row">
                <dt>Case</dt>
                <dd>{selectedPhoto.caseRef}</dd>
              </div>
              <div className="evidence-meta__row">
                <dt>Timestamp</dt>
                <dd>{selectedPhoto.capturedAt}</dd>
              </div>
              <div className="evidence-meta__row">
                <dt>SHA-256</dt>
                <dd>
                  <code>{selectedPhoto.sha256}</code>
                </dd>
              </div>
            </dl>

            {scopedPhotos.length > 1 && selectedIndex >= 0 && (
              <div className="lightbox__footer">
                <button
                  type="button"
                  className="btn-secondary"
                  aria-label="Previous evidence"
                  onClick={() => navigateLightbox(-1)}
                >
                  ← Previous
                </button>
                <span className="lightbox__counter">
                  {selectedIndex + 1} / {scopedPhotos.length}
                </span>
                <button
                  type="button"
                  className="btn-secondary"
                  aria-label="Next evidence"
                  onClick={() => navigateLightbox(1)}
                >
                  Next →
                </button>
              </div>
            )}
          </div>
        )}
      </dialog>
    </div>
  );
}
