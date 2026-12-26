import { Link, useSearchParams } from 'react-router-dom';
import useQuery from '../hooks/useQuery';
import { PAGE_SIZE, parseId, usersQuery } from '../lib/queries';
import { isTrue, permissionName } from '../lib/table';
import { renderTime } from './columns';
import { Page, PageHeader } from './Page';
import QueryResult from './QueryResult';
import RefreshButton from './RefreshButton';

const COLUMNS = [
  { name: 'user_id', label: 'ID' },
  { name: 'name', label: 'Name', render: (name, user) => <Link to={`/users/${user.user_id}`}><bdi>{name || 'No name'}</bdi></Link> },
  { name: 'email', label: 'Email' },
  { name: 'permission', label: 'Permission', render: permissionName },
  { name: 'active', label: 'Email confirmed', render: (value) => (isTrue(value) ? 'Yes' : 'No') },
  { name: 'auth_last_used', label: 'Last used', render: renderTime },
];

function Users() {
  const [params, setParams] = useSearchParams();
  const search = params.get('search') || '';
  const page = parseId(params.get('page')) || 1;
  const query = useQuery(usersQuery({ search, page }));
  const total = Number(query.rows?.[0]?.total || 0);
  const pages = Math.ceil(total / PAGE_SIZE);

  const show = (changes) => {
    const next = { search, page, ...changes };
    setParams({ ...(next.search && { search: next.search }), ...(next.page > 1 && { page: next.page }) });
  };
  const handleSubmit = (e) => {
    e.preventDefault();
    show({ search: new FormData(e.target).get('search').trim(), page: 1 });
  };

  return (
    <Page>
      <PageHeader title="Users" meta={query.rows ? `${total.toLocaleString('en')} ${total === 1 ? 'user' : 'users'}` : null}>
        <RefreshButton onClick={query.reload} />
      </PageHeader>

      <form className="filters" onSubmit={handleSubmit} key={search}>
        <div className="field grow">
          <label htmlFor="search">Name, email or ID</label>
          <input id="search" name="search" type="search" className="input" defaultValue={search} />
        </div>
        <div className="button-row">
          <button type="submit" className="button">Search</button>
          {search && <button type="button" className="button quiet" onClick={() => show({ search: '', page: 1 })}>Clear</button>}
        </div>
      </form>

      <QueryResult query={query} label="Users" columns={COLUMNS} empty={search ? 'Nobody matches this search.' : 'There are no users here.'} />

      {(pages > 1 || page > 1) && (
        <nav className="pager" aria-label="Pages">
          <button type="button" className="button small" disabled={page <= 1} onClick={() => show({ page: page - 1 })}>Previous</button>
          <span className="muted">Page {page}{pages > 0 && ` of ${pages}`}</span>
          <button type="button" className="button small" disabled={page >= pages} onClick={() => show({ page: page + 1 })}>Next</button>
        </nav>
      )}
    </Page>
  );
}

export default Users;
