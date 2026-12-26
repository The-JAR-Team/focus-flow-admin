// The SQL behind the pages. Passwords and session ids are never asked for: with
// a session id somebody can use that person's account.

export const PAGE_SIZE = 100;

/**
 * What the server gets. It refuses changes unless `allow_changes` is set.
 * Versions before that flag ran anything, so there the query itself says it.
 */
export const queryBody = (sql, canChange) => ({
  query: canChange ? sql : `SET TRANSACTION READ ONLY;\n${sql}`,
  allow_changes: canChange,
});

/** Text as an SQL value. */
const quote = (text) => `'${text.replaceAll("'", "''")}'`;

/** An SQL value for ILIKE that matches texts containing `text`. */
const containing = (text) => quote(`%${text.replace(/[\\%_]/g, '\\$&')}%`);

/** An id from an address or a field, or null when it is not one. */
export const parseId = (value) => (/^\d{1,9}$/.test(String(value).trim()) ? Number(value) : null);

const requireId = (value) => {
  const id = parseId(value);
  if (id === null) throw new RangeError(`"${value}" is not an ID.`);
  return id;
};

const where = (conditions) => (conditions.length ? `WHERE ${conditions.join(' AND ')}` : '');

export const USER_COUNTS = `
SELECT COUNT(*) AS total,
  COUNT(*) FILTER (WHERE auth_last_used > NOW() - INTERVAL '7 days') AS recent
FROM "User"`;

export const SESSION_COUNTS = `
SELECT COUNT(*) AS total,
  COUNT(*) FILTER (WHERE expires_at > NOW()) AS active,
  COUNT(*) FILTER (WHERE created_at > NOW() - INTERVAL '24 hours') AS recent
FROM "Sessions"`;

export const PLAYLIST_COUNTS = `
SELECT permission, COUNT(*) AS count
FROM "Playlist"
GROUP BY permission
ORDER BY count DESC`;

/** `total` is the number of users on all pages. */
export const usersQuery = ({ search = '', page = 1 }) => {
  const text = search.trim();
  const id = parseId(text);
  const conditions = [];
  if (text) {
    const pattern = containing(text);
    conditions.push(`(CONCAT(first_name, ' ', last_name) ILIKE ${pattern} OR email ILIKE ${pattern}${id === null ? '' : ` OR user_id = ${id}`})`);
  }
  return `
SELECT user_id, CONCAT(first_name, ' ', last_name) AS name, email, permission, active, auth_last_used,
  COUNT(*) OVER () AS total
FROM "User"
${where(conditions)}
ORDER BY user_id
LIMIT ${PAGE_SIZE} OFFSET ${(page - 1) * PAGE_SIZE}`;
};

export const userQuery = (userId) => `
SELECT user_id, CONCAT(first_name, ' ', last_name) AS name, email, age, permission, active, auth_last_used
FROM "User"
WHERE user_id = ${requireId(userId)}`;

export const userPlaylistsQuery = (userId) => `
SELECT playlist_id, playlist_name, permission
FROM "Playlist"
WHERE user_id = ${requireId(userId)}
ORDER BY playlist_id
LIMIT ${PAGE_SIZE}`;

export const PERIODS = [
  { id: 'day', label: 'Last 24 hours', interval: '1 day' },
  { id: 'week', label: 'Last 7 days', interval: '7 days' },
  { id: 'month', label: 'Last 30 days', interval: '30 days' },
];

export const sessionsQuery = ({ userId, period, state, limit = PAGE_SIZE }) => {
  const conditions = [];
  if (userId) conditions.push(`s.user_id = ${requireId(userId)}`);
  const interval = PERIODS.find(({ id }) => id === period)?.interval;
  if (interval) conditions.push(`s.created_at > NOW() - INTERVAL '${interval}'`);
  if (state === 'active') conditions.push('s.expires_at > NOW()');
  if (state === 'expired') conditions.push('s.expires_at <= NOW()');
  return `
SELECT s.user_id, u.email, s.created_at, s.expires_at, s.expires_at > NOW() AS is_active
FROM "Sessions" s
LEFT JOIN "User" u ON u.user_id = s.user_id
${where(conditions)}
ORDER BY s.created_at DESC
LIMIT ${limit}`;
};

export const EXAMPLES = [
  { label: 'All users', sql: 'SELECT user_id, first_name, last_name, email, permission, active\nFROM "User"\nORDER BY user_id' },
  { label: 'Recent sessions', sql: 'SELECT user_id, created_at, expires_at\nFROM "Sessions"\nORDER BY created_at DESC\nLIMIT 20' },
  { label: 'Playlists', sql: 'SELECT playlist_id, playlist_name, permission, user_id\nFROM "Playlist"\nORDER BY playlist_id\nLIMIT 20' },
  { label: 'Playlists per user', sql: 'SELECT user_id, COUNT(*) AS playlists\nFROM "Playlist"\nGROUP BY user_id\nORDER BY playlists DESC' },
  { label: 'Total users', sql: 'SELECT COUNT(*) AS total_users\nFROM "User"' },
];
