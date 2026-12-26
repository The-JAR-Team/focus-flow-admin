import { Link, useSearchParams } from 'react-router-dom';
import useQuery from '../hooks/useQuery';
import {
  PAGE_SIZE, PERIODS, SESSION_COUNTS, parseId, sessionsQuery,
} from '../lib/queries';
import { Page, PageHeader } from './Page';
import QueryResult from './QueryResult';
import RefreshButton from './RefreshButton';
import { SESSION_COLUMNS } from './columns';
import Stats from './Stats';

const COLUMNS = [
  { name: 'user_id', label: 'User ID' },
  { name: 'email', label: 'Email', render: (email, { user_id: id }) => (email ? <Link to={`/users/${id}`}><bdi>{email}</bdi></Link> : 'Deleted user') },
  ...SESSION_COLUMNS,
];

const COUNTS = [
  { name: 'active', label: 'Active now' },
  { name: 'recent', label: 'Started in the last 24 hours' },
  { name: 'total', label: 'All sessions' },
];

function Sessions() {
  const [params, setParams] = useSearchParams();
  const userId = parseId(params.get('user') || '');
  const period = params.get('period') || '';
  const state = params.get('state') || '';
  const counts = useQuery(SESSION_COUNTS);
  const query = useQuery(sessionsQuery({ userId, period, state }));
  const hasFilters = userId !== null || Boolean(period || state);

  const handleSubmit = (e) => {
    e.preventDefault();
    setParams([...new FormData(e.target)].filter(([, value]) => value));
  };

  return (
    <Page>
      <PageHeader title="Sessions">
        <RefreshButton onClick={() => { counts.reload(); query.reload(); }} />
      </PageHeader>
      <Stats query={counts} items={COUNTS} />

      <form className="filters section" onSubmit={handleSubmit} key={params.toString()}>
        <div className="field">
          <label htmlFor="user">User ID</label>
          <input id="user" name="user" className="input" inputMode="numeric" pattern="\d{1,9}" title="A number" defaultValue={userId ?? ''} />
        </div>
        <div className="field">
          <label htmlFor="period">Started</label>
          <select id="period" name="period" className="input" defaultValue={period}>
            <option value="">Any time</option>
            {PERIODS.map(({ id, label }) => <option key={id} value={id}>{label}</option>)}
          </select>
        </div>
        <div className="field">
          <label htmlFor="state">Status</label>
          <select id="state" name="state" className="input" defaultValue={state}>
            <option value="">Any</option>
            <option value="active">Active</option>
            <option value="expired">Expired</option>
          </select>
        </div>
        <div className="button-row">
          <button type="submit" className="button">Apply</button>
          {hasFilters && <button type="button" className="button quiet" onClick={() => setParams({})}>Clear</button>}
        </div>
      </form>

      <QueryResult query={query} label="Sessions" columns={COLUMNS} empty="No session matches these filters." />
      {query.rows?.length === PAGE_SIZE && <p className="muted table-note">These are the newest {PAGE_SIZE}. Use the filters to find older ones.</p>}
    </Page>
  );
}

export default Sessions;
