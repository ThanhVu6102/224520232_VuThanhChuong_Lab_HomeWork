export function GallerySkeleton({ label = 'Loading view…' }: { label?: string }) {
  return (
    <section
      className="gallery-skeleton"
      aria-busy="true"
      aria-live="polite"
      aria-label={label}
    >
      <div className="gallery-skeleton__bar" />
      <div className="gallery-skeleton__grid">
        <div className="gallery-skeleton__card" />
        <div className="gallery-skeleton__card" />
        <div className="gallery-skeleton__card" />
      </div>
    </section>
  );
}
