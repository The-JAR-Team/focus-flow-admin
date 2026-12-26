import assert from 'node:assert/strict';
import test from 'node:test';
import * as queries from '../src/lib/queries.js';

const { parseId, sessionsQuery, userPlaylistsQuery, userQuery, usersQuery } = queries;

test('only whole numbers are ids', () => {
  assert.equal(parseId(' 42 '), 42);
  assert.equal(parseId(7), 7);
  for (const bad of ['', '1; DROP TABLE "User"', '-1', '1.5', '1e3', '0x10', null, undefined, '12345678901']) {
    assert.equal(parseId(bad), null, String(bad));
  }
});

test('a query is never built from something that is not an id', () => {
  const attack = '1 OR 1=1';
  assert.throws(() => userQuery(attack), RangeError);
  assert.throws(() => userPlaylistsQuery(attack), RangeError);
  assert.throws(() => sessionsQuery({ userId: attack }), RangeError);
});

test('only a query that may change data says so', () => {
  assert.deepEqual(queries.queryBody('SELECT 1', false), { query: 'SET TRANSACTION READ ONLY;\nSELECT 1', allow_changes: false });
  assert.deepEqual(queries.queryBody('DELETE FROM x', true), { query: 'DELETE FROM x', allow_changes: true });
});

test('a search stays inside its quotes', () => {
  const sql = usersQuery({ search: "O'Brien'; DELETE FROM \"User\" --" });
  assert.ok(sql.includes("ILIKE '%O''Brien''; DELETE FROM \"User\" --%'"));
  assert.ok(usersQuery({ search: '100%_\\' }).includes("'%100\\%\\_\\\\%'"));
});

test('a number also finds the user with that id', () => {
  assert.ok(usersQuery({ search: '12' }).includes('OR user_id = 12'));
  assert.ok(!usersQuery({ search: 'dana' }).includes('user_id ='));
  assert.ok(!usersQuery({ search: ' ' }).includes('WHERE'));
});

test('pages of users follow each other', () => {
  assert.ok(usersQuery({}).endsWith('LIMIT 100 OFFSET 0'));
  assert.ok(usersQuery({ page: 3 }).endsWith('LIMIT 100 OFFSET 200'));
});

test('session filters', () => {
  const all = sessionsQuery({});
  assert.ok(!all.includes('WHERE'));
  const some = sessionsQuery({ userId: 4, period: 'week', state: 'expired' });
  assert.ok(some.includes("WHERE s.user_id = 4 AND s.created_at > NOW() - INTERVAL '7 days' AND s.expires_at <= NOW()"));
  assert.equal(sessionsQuery({ period: "'; DROP", state: 'odd' }), all); // from the address bar
});

test('no page or example asks for passwords or keys to an account', () => {
  const texts = [
    queries.USER_COUNTS, queries.SESSION_COUNTS, queries.PLAYLIST_COUNTS, usersQuery({ search: 'a' }), userQuery(1),
    userPlaylistsQuery(1), sessionsQuery({ userId: 1 }), ...queries.EXAMPLES.map(({ sql }) => sql),
  ];
  texts.forEach((sql) => assert.doesNotMatch(sql, /password|session_id|token|SELECT \*|\bs\.\*|\bu\.\*/i));
});
