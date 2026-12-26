import { Link, useParams } from 'react-router-dom';
import useQuery from '../hooks/useQuery';
import {
  parseId, sessionsQuery, userPlaylistsQuery, userQuery,
} from '../lib/queries';
import { formatTime, isTrue, permissionName } from '../lib/table';
import { ErrorPage, LoadingPage, Page, PageHeader } from './Page';
import QueryResult from './QueryResult';
import RefreshButton from './RefreshButton';
import { SESSION_COLUMNS } from './columns';

const BACK = { to: '/users', label: 'Users' };
const RECENT = 10;

const PLAYLIST_COLUMNS = [
  { name: 'playlist_id', label: 'ID' },
  { name: 'playlist_name', label: 'Name' },
  { name: 'permission', label: 'Permission', render: (value) => <span className="capitalize">{value}</span> },
];

function UserDetails({ userId }) {
  const details = useQuery(userQuery(userId));
  const sessions = useQuery(sessionsQuery({ userId, limit: RECENT }));
  const playlists = useQuery(userPlaylistsQuery(userId));

  if (details.error && !details.isLoading) {
    return <ErrorPage title={`User ${userId}`} error={details.error} back={BACK} onRetry={details.reload} />;
  }
  if (!details.rows) return <LoadingPage message="Loading the user" />;
  const [user] = details.rows;
  if (!user) return <ErrorPage title={`User ${userId}`} error="There is no user with this ID." back={BACK} />;

  return (
    <Page>
      <PageHeader title={user.name || 'No name'} back={BACK} meta={<bdi>{user.email}</bdi>}>
        <RefreshButton onClick={() => [details, sessions, playlists].forEach(({ reload }) => reload())} />
      </PageHeader>

      <dl className="stats plain">
        <div><dt>ID</dt><dd>{user.user_id}</dd></div>
        <div><dt>Permission</dt><dd>{permissionName(user.permission)}</dd></div>
        <div><dt>Age</dt><dd>{user.age || '–'}</dd></div>
        <div><dt>Email confirmed</dt><dd>{isTrue(user.active) ? 'Yes' : 'No'}</dd></div>
        <div><dt>Last used</dt><dd>{formatTime(user.auth_last_used) || '–'}</dd></div>
      </dl>

      <section className="section">
        <div className="section-header">
          <h2>Recent sessions</h2>
          <Link to={`/sessions?user=${userId}`}>All sessions</Link>
        </div>
        <QueryResult query={sessions} label="Recent sessions" columns={SESSION_COLUMNS} empty="This user has not signed in yet." />
      </section>

      <section className="section">
        <h2>Playlists</h2>
        <QueryResult query={playlists} label="Playlists" columns={PLAYLIST_COLUMNS} empty="This user has no playlists." />
      </section>
    </Page>
  );
}

function UserPage() {
  const { userId } = useParams();
  const id = parseId(userId);
  if (id === null) return <ErrorPage title="User" error="This is not a user ID." back={BACK} />;
  return <UserDetails key={id} userId={id} />;
}

export default UserPage;
