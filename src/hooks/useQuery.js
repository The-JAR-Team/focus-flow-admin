import { useCallback, useEffect, useState } from 'react';
import { toRecords } from '../lib/table';
import { runQuery } from '../services/database';

/**
 * The rows of a query from lib/queries.js, as objects. While another query
 * loads, the rows of the last one stay.
 */
export default function useQuery(sql) {
  const [state, setState] = useState({ key: null, rows: null, error: null });
  const [attempt, setAttempt] = useState(0);
  const key = `${attempt} ${sql}`;

  useEffect(() => {
    let isCurrent = true;
    const finish = (result) => { if (isCurrent) setState({ key, rows: null, error: null, ...result }); };
    runQuery(sql).then(
      (table) => finish({ rows: toRecords(table) }),
      (error) => finish({ error: error.message }),
    );
    return () => { isCurrent = false; };
  }, [key, sql]);

  const reload = useCallback(() => setAttempt((n) => n + 1), []);
  return { rows: state.rows, error: state.error, isLoading: state.key !== key, reload };
}
