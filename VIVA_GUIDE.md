# FixFlow viva guide

## FF-101 — React startup

Open [main.jsx](client/src/main.jsx) first. The browser loads [index.html](client/index.html). React uses `createRoot` and `render` to mount [App.jsx](client/src/App.jsx). The root component `App` displays the project name using [index.css](client/src/index.css). No parent page exists yet. Homepage sections are planned for FF-104.

Anyone can open this screen. It has no form, validation, session or database request. A missing root element prevents React from mounting.

**Demo.** Run `npm run dev` from the root and open [the local client](http://127.0.0.1:5173). The FixFlow heading was verified in Edge.

- **Where does React start?** In main.jsx, where React attaches to the root element.
- **What does App do?** It returns the current screen. Page routing comes later.

## FF-101 — API startup and readiness

Open [server.js](server/src/server.js) first. `startServer` checks the port and normally waits for `connectDatabase` in [db.js](server/src/config/db.js) before listening. With `SKIP_DB=false`, Mongoose connects to `mongodb://127.0.0.1:27017/fixflow` before Express starts listening.

**Trace.** Open the [proxied health URL](http://127.0.0.1:5173/api/health) in a browser. [Vite](client/vite.config.js) forwards `GET /api/health` to [Express](server/src/app.js). The handler `getHealth` calls `isDatabaseReady` in [db.js](server/src/config/db.js) to read Mongoose connection state. This public diagnostic requires no login, reads no user data and changes no records. There is no React event handler or model for this check.

**Startup rules.** An invalid port, missing database URI or failed initial connection stops normal startup. If the running API loses its connection, the handler returns HTTP 503 with `DATABASE_NOT_READY` once Mongoose reports the disconnect.

**Demo.** Start MongoDB, run `npm run dev` and compare [Express directly](http://127.0.0.1:5000/api/health) with [the Vite proxy](http://127.0.0.1:5173/api/health). Both returned HTTP 200 with `{"data":{"server":"running","database":"ready"}}`.

- **Why separate server.js from app.js?** One starts the listener and database connection. The other defines the Express application so tests can import it separately.
- **How do we know MongoDB answered?** The route checks whether Mongoose reports a connected state (`readyState === 1`). A separate ping on `fixflow` returned `{ ok: 1 }`, confirming the database answered a command.

FF-102 onward is planned. See [progress](PROGRESS.md) for pending checks.
