# FixFlow viva guide

## FF-101 — React startup

Open [main.jsx](client/src/main.jsx) first. The browser loads [index.html](client/index.html). React uses `createRoot` and `render` to mount [App.jsx](client/src/App.jsx). The root component `App` displays the project name using [index.css](client/src/index.css). No parent page exists yet. Homepage sections are planned for FF-104.

Anyone can open this screen. The root screen has no form. AuthProvider now checks the current session before routing. A missing root element prevents React from mounting.

**Demo.** Run `npm run dev` from the root and open [the local client](http://127.0.0.1:5173). The FixFlow heading was verified in Edge.

- **Where does React start?** In main.jsx, where React attaches to the root element.
- **What does App do?** It sets up the session provider, page routes and dashboard guards.

## FF-101 — API startup and readiness

Open [server.js](server/src/server.js) first. `startServer` checks the port and normally waits for `connectDatabase` in [db.js](server/src/config/db.js) before listening. With `SKIP_DB=false`, Mongoose connects to `mongodb://127.0.0.1:27017/fixflow` before Express starts listening.

**Trace.** Open the [proxied health URL](http://127.0.0.1:5173/api/health) in a browser. [Vite](client/vite.config.js) forwards `GET /api/health` to [Express](server/src/app.js). The handler `getHealth` calls `isDatabaseReady` in [db.js](server/src/config/db.js) to read Mongoose connection state. This public diagnostic requires no login, reads no user data and changes no records. There is no React event handler or model for this check.

**Startup rules.** An invalid port, missing database URI or failed initial connection stops normal startup. If the running API loses its connection, the handler returns HTTP 503 with `DATABASE_NOT_READY` once Mongoose reports the disconnect.

**Demo.** Start MongoDB, run `npm run dev` and compare [Express directly](http://127.0.0.1:5000/api/health) with [the Vite proxy](http://127.0.0.1:5173/api/health). Both returned HTTP 200 with `{"data":{"server":"running","database":"ready"}}`.

- **Why separate server.js from app.js?** One starts the listener and database connection. The other defines the Express application so tests can import it separately.
- **How do we know MongoDB answered?** The route checks whether Mongoose reports a connected state (`readyState === 1`). A separate ping on `fixflow` returned `{ ok: 1 }`, confirming the database answered a command.

## FF-102 - Model relationships and indexes

Open [db.js](server/src/config/db.js) first. After Mongoose connects, `connectDatabase` waits for all five models' `init()` calls before [startServer](server/src/server.js) starts listening. MongoDB stores ObjectId references. A reference tells Mongoose which model to look up. Controllers must still check ownership, roles and record existence in later tasks.

| Model | How to trace it |
|---|---|
| [User](server/src/models/User.js) | `userSchema` holds the account. Email is trimmed, lowercased and unique. Hash, phone and session version are excluded from normal queries. One customer or worker can have many bookings. Admin is a role on User. |
| [Category](server/src/models/Category.js) | `categorySchema` gives each service a unique slug. Many workers and visits can reference one category. |
| [WorkerProfile](server/src/models/WorkerProfile.js) | `workerProfileSchema` links one worker through unique `userId` and one service through `categoryId`. A pending worker can finish their details later. Approval, category, city and area share a search index. |
| [Booking](server/src/models/Booking.js) | `bookingSchema` links two User IDs and one Category ID. Each `historySchema` entry records status, acting User and time. Customer/date and worker/date indexes support schedules. The original category and fee stay fixed. |
| [Review](server/src/models/Review.js) | `reviewSchema` connects one booking to at most one review. It stores the customer and worker User IDs for that visit. Ratings must be integers from 1 to 5. A worker index supports review lookup. |

**Demo.** In MongoDB Compass, open the local `fixflow_demo` database after seeding. Follow the accepted booking's `workerId` to the plumbing user's `_id`, then match it to `workerProfiles.userId`. Compare the profile and booking category IDs and fees. Open the bookings indexes and inspect the unique worker/time index filtered by `slotHeld: true`. The index was verified. Simultaneous booking requests remain pending for T06.

- **Why store the fee twice?** The profile holds the current fee. A booking preserves the fee agreed for that visit.
- **Can a cancelled booking remain in history?** Yes. The later cancellation handler must set `slotHeld` to false in the same update. The unique index then ignores that visit. Pending, accepted, in-progress and completed visits keep the slot.

## FF-102 - Repeatable demo seed

Open [seed.js](server/src/scripts/seed.js) first. This is a local developer command. There is no UI, public registration endpoint or HTTP route for seeding.

1. Run `npm run seed` from the [root](package.json). The [server script](server/package.json) loads the private environment file and runs `seedDemo`.
2. `checkDemoSettings` rejects production mode, any target other than the approved local demo URI and missing or oversized passwords. See [environment placeholders](server/.env.example). A failed check stops the seed with a nonzero exit code.
3. `connectDatabase` prepares the indexes. `seedDemo` checks category slugs. `seedUser` checks normalized email and hashes new passwords with bcrypt. `seedWorker` checks the linked User ID before creating a profile.
4. `seedAcceptedVisit` uses a fixed demo booking ID. On first creation it sets yesterday's noon in Lahore, stored as 07:00 UTC. Its history links the customer request and assigned worker acceptance. Later runs preserve that date and any subsequent decisions.

**Demo.** Run the command twice and refresh Compass after each run. On a fresh demo database both runs yielded 10 accounts, 6 categories, 7 profiles, 1 accepted visit and 0 reviews. All documents matched. The script does not reset existing accounts or edited profiles. FF-103 adds login and role checks. Review permissions are planned for FF-303.

- **Why can the command run twice?** It checks stable identifiers before inserting. Unique indexes also reject duplicate keys.
- **Where are passwords kept?** Local demo passwords stay in the ignored server environment file. MongoDB stores bcrypt hashes only.

## FF-103 - Registration

Open [Register.jsx](client/src/pages/auth/Register.jsx). The parent [App.jsx](client/src/App.jsx) uses `GuestRoute` for both account forms. In `handleRegister`, the selected role, name, email and password go to `register` in [AuthContext.jsx](client/src/context/AuthContext.jsx), then `registerAccount` in [authApi.js](client/src/api/authApi.js). [http.js](client/src/api/http.js) uses Axios and browser cookies.

1. `POST /api/auth/register` reaches [app.js](server/src/app.js). [checkOrigin](server/src/middleware/validationMiddleware.js) checks the sending website for all API mutations.
2. [authRoutes.js](server/src/routes/authRoutes.js) limits login and registration to 20 combined attempts per IP per 15 minutes. `validateCredentials` checks allowed fields, email, name, password length and the public roles customer and worker. Admin signup and extra fields return 400.
3. [authController.js](server/src/controllers/authController.js) runs `register`. It hashes the password with bcrypt, saves [User](server/src/models/User.js) and creates a pending, unavailable [WorkerProfile](server/src/models/WorkerProfile.js) for workers. A failed profile insert rolls back just the newly inserted user. [handleError](server/src/middleware/errorMiddleware.js) returns 409 for duplicate email.
4. `setSessionCookie` signs the session. `safeAccount` returns only ID, name, email and role with 201. React shows the matching dashboard.

**Demo.** Open [/register?role=worker](http://127.0.0.1:5173/register?role=worker) in demo mode. Register a new fictional worker. Look for pending status. Basic API checks passed for both public roles. T01 and full T03 remain scheduled.

- **Why hash passwords?** The database can verify a login using bcrypt without keeping the original password.
- **Can a worker approve themselves?** The registration handler accepts no approval field. The profile defaults to pending.

## FF-103 - Login

Open [Login.jsx](client/src/pages/auth/Login.jsx). Trace `handleLogin` to [AuthContext.login](client/src/context/AuthContext.jsx), [loginAccount](client/src/api/authApi.js), `POST /api/auth/login`, [authRoutes.js](server/src/routes/authRoutes.js) and [authController.login](server/src/controllers/authController.js). The same origin, request limit and credential checks apply. The controller looks up [User](server/src/models/User.js) by normalized email and uses `bcrypt.compare`. A mismatch returns 401 with the same message for either credential.

[setSessionCookie](server/src/middleware/authMiddleware.js) signs a two-hour JWT containing the account ID and session version. The cookie is HTTP-only, SameSite Lax, scoped to /api and Secure in production. The JSON response carries only safe account fields. React stores the account in memory. Demo mode uses a different cookie name and audience.

**Demo.** Use [the demo instructions](README.md) to sign in at [/login](http://127.0.0.1:5173/login) with each seeded role. Expect its own dashboard. Customer return paths accept only local /workers/ URLs with a 24-digit hexadecimal ID. The worker profile page and the end-to-end return demonstration await a later task.

- **Where does the browser store the JWT?** In an HTTP-only cookie, inaccessible to page JavaScript.
- **How is the role determined?** Express reads the saved User role. The login form has no role choice.

## FF-103 - Restore and authorize a dashboard

Open [App.jsx](client/src/App.jsx). [AuthProvider](client/src/context/AuthContext.jsx) calls `restoreSession` on startup. [getSession](client/src/api/authApi.js) sends `GET /api/auth/me` through [authRoutes.js](server/src/routes/authRoutes.js). [requireAuth](server/src/middleware/authMiddleware.js) verifies the cookie signature, audience and expiry, reads [User](server/src/models/User.js) and matches sessionVersion. [getCurrentUser](server/src/controllers/authController.js) returns the safe fields. A 401 means guest. A connection error gives a retry action.

`ProtectedDashboard` redirects guests to login and signed-in users to their own role. `DashboardAccount` calls [getDashboard](client/src/api/dashboardApi.js). On `GET /api/dashboard?role=worker`, [dashboardRoutes.js](server/src/routes/dashboardRoutes.js) runs `requireAuth`, then `checkDashboardRole` and [requireRole](server/src/middleware/roleMiddleware.js). A role mismatch returns 403. [dashboardController.getDashboard](server/src/controllers/dashboardController.js) takes the account from the verified session and looks up [WorkerProfile](server/src/models/WorkerProfile.js) by that user's ID for worker approval status. These requests change no records.

**Demo.** Log in as the demo plumber, refresh /worker and point out the approval state. All three roles reached their own dashboard in Edge. Worker refresh passed. Full T03, T10 and T13 remain pending.

- **Why check the role twice?** React directs navigation. Express decides whether to release data even if someone sends a request directly.
- **Can a pending worker log in?** Yes. Approval for receiving bookings is separate from account access.

## FF-103 - Logout

Open [App.jsx](client/src/App.jsx) at `DashboardAccount.handleLogout`. [AuthContext.logout](client/src/context/AuthContext.jsx) calls [logoutAccount](client/src/api/authApi.js). `POST /api/auth/logout` passes [checkOrigin](server/src/middleware/validationMiddleware.js) and [requireAuth](server/src/middleware/authMiddleware.js) through [authRoutes.js](server/src/routes/authRoutes.js). The [logout controller](server/src/controllers/authController.js) increments sessionVersion for the authenticated [User](server/src/models/User.js), calls `clearSessionCookie` and returns 204. React clears the account and redirects to login. A 401 also clears stale client state. Other failures display an error.

**Demo.** Select Log out on a dashboard. Show the login screen. All three logouts passed. Expiry and replay tests are reserved for T02.

- **Why increment the version?** Older signed tokens no longer match the database.
- **Does this affect other sessions?** Yes. Earlier cookies for that account in the same database become invalid.

See [progress](PROGRESS.md) for verification and pending tasks.
