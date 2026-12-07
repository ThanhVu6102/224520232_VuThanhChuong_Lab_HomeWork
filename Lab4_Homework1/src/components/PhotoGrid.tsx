import { Link, useSearchParams } from 'react-router';
import { CATEGORIES, EVIDENCE_PHOTOS, type EvidenceCategory } from '../data/evidence';

export function PhotoGrid() {
  const [searchParams, setSearchParams] = useSearchParams();
  const rawCategory = searchParams.get('category') ?? 'all';
  const activeCategory: EvidenceCategory = CATEGORIES.some((c) => c.id === rawCategory)
    ? (rawCategory as EvidenceCategory)
    : 'all';

  const visiblePhotos =
    activeCategory === 'all'
      ? EVIDENCE_PHOTOS
      : EVIDENCE_PHOTOS.filter((photo) => photo.category === activeCategory);

  const handleCategoryChange = (category: EvidenceCategory) => {
    const next = new URLSearchParams(searchParams);
    if (category === 'all') {
      next.delete('category');
    } else {
      next.set('category', category);
    }
    setSearchParams(next);
  };

  const handleOpenPhoto = (photoId: string) => {
    const next = new URLSearchParams(searchParams);
    next.set('photoId', photoId);
    setSearchParams(next);
  };

  return (
    <section className="gallery-section" aria-labelledby="gallery-heading">
      <div className="gallery-toolbar">
        <h2 id="gallery-heading" className="gallery-section__title">
          Evidence Archive
        </h2>
        <div className="filter-group" role="group" aria-label="Filter evidence by category">
          {CATEGORIES.map((category) => {
            const isSelected = activeCategory === category.id;
            return (
              <button
                key={category.id}
                type="button"
                className={`filter-btn${isSelected ? ' filter-btn--active' : ''}`}
                aria-pressed={isSelected}
                onClick={() => handleCategoryChange(category.id)}
              >
                {category.label}
              </button>
            );
          })}
        </div>
      </div>

      <p className="gallery-status" role="status" aria-live="polite">
        Showing {visiblePhotos.length} of {EVIDENCE_PHOTOS.length} exhibits
        {activeCategory !== 'all' ? ` in ${activeCategory}` : ''}.
      </p>

      <div className="photo-grid">
        {visiblePhotos.map((photo) => (
          <article key={photo.id} className="photo-card">
            <button
              type="button"
              className="photo-card__trigger"
              onClick={() => handleOpenPhoto(photo.id)}
              aria-label={`Open lightbox for ${photo.title}`}
            >
              <img
                src={photo.imageUrl}
                alt={photo.alt}
                width={800}
                height={500}
                loading="lazy"
                decoding="async"
                className="photo-card__img"
              />
            </button>
            <div className="photo-card__body">
              <span className="photo-card__badge">{photo.category}</span>
              <h3 className="photo-card__title">{photo.title}</h3>
              <p className="photo-card__summary">{photo.summary}</p>
              <div className="photo-card__actions">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => handleOpenPhoto(photo.id)}
                >
                  Inspect Lightbox
                </button>
                <Link
                  className="btn-link"
                  to={`/evidence/${photo.id}${searchParams.get('category') ? `?category=${searchParams.get('category')}` : ''}`}
                >
                  Full Dossier
                </Link>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
