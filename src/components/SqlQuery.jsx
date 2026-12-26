import { useState } from 'react';
import { Copy } from 'lucide-react';
import { EXAMPLES } from '../lib/queries';
import { toClipboardText } from '../lib/table';
import { runQuery } from '../services/database';
import DataTable from './DataTable';
import { Page, PageHeader } from './Page';
import Spinner from './Spinner';

const MAX_SHOWN = 500; // more would make the page slow

function Result({ result }) {
  const [copyStatus, setCopyStatus] = useState('');
  const { columns, rows } = result;
  if (!rows.length) return <p className="empty">The query found nothing.</p>;

  const copy = () => navigator.clipboard.writeText(toClipboardText(result)).then(
    () => setCopyStatus('Copied.'),
    () => setCopyStatus('Your browser did not allow copying.'),
  );

  return (
    <>
      <div className="section-header">
        <h2>{rows.length.toLocaleString('en')} {rows.length === 1 ? 'row' : 'rows'}</h2>
        <div className="button-row">
          <span className="muted" role="status">{copyStatus}</span>
          <button type="button" className="button small" onClick={copy}>
            <Copy aria-hidden />
            Copy as table
          </button>
        </div>
      </div>
      {/* Two columns can have the same name, so they go by position. */}
      <DataTable label="Result" columns={columns.map((label, i) => ({ name: i, label }))} rows={rows.slice(0, MAX_SHOWN)} />
      {rows.length > MAX_SHOWN && <p className="muted table-note">Only the first {MAX_SHOWN} are shown. Copying takes all of them.</p>}
    </>
  );
}

function SqlQuery() {
  const [sql, setSql] = useState('');
  const [canChange, setCanChange] = useState(false);
  const [state, setState] = useState({ status: 'idle' }); // idle, running, done (result) or failed (error)

  const run = async () => {
    if (!sql.trim() || state.status === 'running') return;
    setState({ status: 'running' });
    try {
      setState({ status: 'done', result: await runQuery(sql, { canChange }) });
    } catch (error) {
      setState({ status: 'failed', error: error.message });
    }
    setCanChange(false); // permission for this one query
  };

  const handleKeyDown = (e) => {
    if (e.key !== 'Enter' || !(e.ctrlKey || e.metaKey)) return;
    e.preventDefault();
    run();
  };

  return (
    <Page>
      <PageHeader title="SQL query" meta="Runs on the live database." />

      <form className="form" onSubmit={(e) => { e.preventDefault(); run(); }}>
        <div className="chips" role="group" aria-label="Examples">
          <span className="muted">Examples</span>
          {EXAMPLES.map((example) => (
            <button key={example.label} type="button" className="chip" onClick={() => setSql(example.sql)}>{example.label}</button>
          ))}
        </div>
        <div className="field">
          <label htmlFor="sql">Query</label>
          <textarea
            id="sql"
            className="input code"
            rows={7}
            spellCheck={false}
            autoCapitalize="off"
            dir="ltr"
            value={sql}
            onChange={(e) => setSql(e.target.value)}
            onKeyDown={handleKeyDown}
          />
        </div>
        <div className="query-actions">
          <label className="checkbox">
            <input type="checkbox" checked={canChange} onChange={(e) => setCanChange(e.target.checked)} />
            Let this query change data
          </label>
          <button type="submit" className={`button ${canChange ? 'danger' : 'primary'}`} disabled={!sql.trim() || state.status === 'running'} title="Ctrl+Enter">
            {canChange ? 'Run and allow changes' : 'Run'}
          </button>
        </div>
        {canChange && <p className="notice problem" role="alert">Changes to the live database happen at once and cannot be undone here.</p>}
      </form>

      <section className="section" aria-live="polite">
        {state.status === 'running' && <Spinner message="Running the query" />}
        {state.status === 'failed' && <p className="notice problem query-error" role="alert">{state.error}</p>}
        {state.status === 'done' && <Result result={state.result} />}
      </section>
    </Page>
  );
}

export default SqlQuery;
