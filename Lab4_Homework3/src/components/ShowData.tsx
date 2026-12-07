export function ShowData({ data, title = 'Submitted Appeal Inspector' }: { data: Record<string, unknown>; title?: string }) {
  return (
    <section className="inspector-card" aria-label={title}>
      <h4 className="inspector-card__title">{title}</h4>
      <dl className="json-inspector">
        {Object.entries(data).map(([key, val]) => (
          <div key={key} className="data-row">
            <dt>{key}</dt>
            <dd>{String(val)}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
