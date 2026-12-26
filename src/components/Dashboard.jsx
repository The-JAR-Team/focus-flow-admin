import { Link } from 'react-router-dom';
import useQuery from '../hooks/useQuery';
import useSession from '../hooks/useSession';
import { PLAYLIST_COUNTS, SESSION_COUNTS, USER_COUNTS } from '../lib/queries';
import { Page, PageHeader } from './Page';
import QueryResult from './QueryResult';
import RefreshButton from './RefreshButton';
import ServerStatus from './ServerStatus';
import Stats from './Stats';

const PLAYLIST_COLUMNS = [
  { name: 'permission', label: 'Permission', render: (value) => <span className="capitalize">{value}</span> },
  { name: 'count', label: 'Playlists' },
];

function Dashboard() {
  const { user } = useSession();
  const users = useQuery(USER_COUNTS);
  const sessions = useQuery(SESSION_COUNTS);
  const playlists = useQuery(PLAYLIST_COUNTS);
  const refresh = () => [users, sessions, playlists].forEach(({ reload }) => reload());

  return (
    <Page>
      <PageHeader title="Dashboard" meta={<>Signed in as <bdi>{user.email}</bdi></>}>
        <RefreshButton onClick={refresh} />
      </PageHeader>

      <section>
        <div className="section-header">
          <h2>Users</h2>
          <Link to="/users">All users</Link>
        </div>
        <Stats query={users} items={[{ name: 'total', label: 'Users' }, { name: 'recent', label: 'Active in the last 7 days' }]} />
      </section>

      <section className="section">
        <div className="section-header">
          <h2>Sessions</h2>
          <Link to="/sessions">All sessions</Link>
        </div>
        <Stats
          query={sessions}
          items={[{ name: 'total', label: 'Sessions' }, { name: 'active', label: 'Active now' }, { name: 'recent', label: 'Started in the last 24 hours' }]}
        />
      </section>

      <section className="section small-table">
        <h2>Playlists</h2>
        <QueryResult query={playlists} label="Playlists by permission" columns={PLAYLIST_COLUMNS} empty="There are no playlists yet." />
      </section>

      <section className="section">
        <h2>Server</h2>
        <ServerStatus />
      </section>
    </Page>
  );
}

export default Dashboard;
