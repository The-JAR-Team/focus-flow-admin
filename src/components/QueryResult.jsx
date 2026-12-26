import DataTable from './DataTable';
import Spinner from './Spinner';

/** The table of a useQuery() result, or why there is none. */
function QueryResult({ query, label, columns, empty }) {
  const { rows, error, isLoading, reload } = query;
  if (error && !isLoading) {
    return (
      <p className="notice problem" role="alert">
        {error}
        <button type="button" onClick={reload}>Try again</button>
      </p>
    );
  }
  if (!rows) return <Spinner message="Loading" />;
  return (
    <div aria-busy={isLoading} className="query-result">
      {rows.length ? <DataTable label={label} columns={columns} rows={rows} /> : <p className="empty">{empty}</p>}
    </div>
  );
}

export default QueryResult;
