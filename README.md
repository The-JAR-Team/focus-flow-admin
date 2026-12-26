# Focus Flow Admin

The admin site of [FocusFlow](https://github.com/The-JAR-Team/focus-flow-client): users, sessions, playlists and SQL queries. It needs an account with admin permission on the [FocusFlow server](https://github.com/The-JAR-Team/focus-flow-server).

**Live site:** https://the-jar-team.github.io/focus-flow-admin/

## Pages

- **Dashboard.** Numbers of users, sessions and playlists, and whether the server is running.
- **Users.** Search by name, email or ID. Open a user to see their recent sessions and playlists.
- **Sessions.** Filter by user, time and status.
- **SQL query.** Run a query and copy the result into a spreadsheet. The database refuses changes unless you allow them for that one query.

Light and dark mode switch in the top bar.

## Run it

You need Node.js 22 or newer.

```bash
npm install
npm run dev
```

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Build the site into `dist/` |
| `npm run preview` | Serve the built site locally |
| `npm run deploy` | Build and publish to GitHub Pages |
| `npm test` | Run the tests |
| `npm run lint` | Check the code style |

The server's address is in `src/config/server.js`. To use another one, put this in a file called `.env.local`:

```
VITE_API_URL=http://localhost:5000/api
```

## Keep it safe

- Admin passwords are sent to the server's address. Use only a domain that the team controls, and change it before you let a domain expire.
- People choose their own names and playlist titles, and those end up in an admin's browser. Show them as text and never with `dangerouslySetInnerHTML`. A test checks this.
- Do not ask for `password` or `session_id` in queries. With a session ID somebody can use that person's account.
- What this site hides is not protected. The server has to check the permission for every request.

## How it is put together

```
src/config/       Server address
src/lib/          SQL and table helpers, covered by tests/
src/services/     Requests to the server, and what this browser remembers
src/hooks/        Session, theme and query hooks
src/components/   Pages and interface
src/styles/       Colors for both themes (theme.css), shared controls (base.css) and page styles
```
