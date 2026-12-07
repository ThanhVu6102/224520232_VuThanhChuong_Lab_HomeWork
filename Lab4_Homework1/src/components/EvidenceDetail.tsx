import { Link, useParams, useSearchParams } from 'react-router';
import { EVIDENCE_PHOTOS } from '../data/evidence';

export default function EvidenceDetail() {
  const { id } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const photo = EVIDENCE_PHOTOS.find((item) => item.id === id);

  if (!photo) {
    return (
      <section className="not-found" role="alert">
        <h2>404: Evidence Exhibit Not Found</h2>
        <p>No exhibit matches identifier &ldquo;{id}&rdquo;.</p>
        <Link className="btn-secondary" to="/">
          Return to Evidence Gallery
        </Link>
      </section>
    );
  }

  const openInLightbox = () => {
    const next = new URLSearchParams(searchParams);
    next.set('photoId', photo.id);
    setSearchParams(next);
  };

  return (
    <article className="detail-card" aria-labelledby="detail-title">
      <div className="detail-card__header">
        <Link
          className="btn-link"
          to={searchParams.get('category') ? `/?category=${searchParams.get('category')}` : '/'}
        >
          ← Back to Gallery
        </Link>
        <button type="button" className="btn-secondary" onClick={openInLightbox}>
          Open Native Lightbox
        </button>
      </div>

      <h2 id="detail-title" className="detail-card__title">
        {photo.title}
      </h2>

      <img
        src={photo.imageUrl}
        alt={photo.alt}
        width={800}
        height={500}
        className="detail-card__img"
      />

      <p className="detail-card__summary">{photo.summary}</p>

      <dl className="evidence-meta">
        <div className="evidence-meta__row">
          <dt>Exhibit ID</dt>
          <dd>{photo.id}</dd>
        </div>
        <div className="evidence-meta__row">
          <dt>Category</dt>
          <dd>{photo.category}</dd>
        </div>
        <div className="evidence-meta__row">
          <dt>Case Reference</dt>
          <dd>{photo.caseRef}</dd>
        </div>
        <div className="evidence-meta__row">
          <dt>Captured At (UTC)</dt>
          <dd>{photo.capturedAt}</dd>
        </div>
        <div className="evidence-meta__row">
          <dt>Captured By</dt>
          <dd>{photo.capturedBy}</dd>
        </div>
        <div className="evidence-meta__row">
          <dt>SHA-256 Prefix</dt>
          <dd>
            <code>{photo.sha256}</code>
          </dd>
        </div>
      </dl>
    </article>
  );
}
