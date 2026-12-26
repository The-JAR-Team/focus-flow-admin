/** Headline numbers from the only row of a query. `items` are { name, label }. */
function Stats({ query, items }) {
  const { rows, error, isLoading, reload } = query;
  if (error && !isLoading) {
    return (
      <p className="notice problem" role="alert">
        {error}
        <button type="button" onClick={reload}>Try again</button>
      </p>
    );
  }
  return (
    <dl className="stats" aria-busy={isLoading}>
      {items.map(({ name, label }) => (
        <div key={name}>
          <dt>{label}</dt>
          <dd>{rows?.[0] ? Number(rows[0][name]).toLocaleString('en') : '–'}</dd>
        </div>
      ))}
    </dl>
  );
}

export default Stats;
