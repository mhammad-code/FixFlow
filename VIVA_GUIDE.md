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

## FF-102 ? Model relationships and indexes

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

## FF-102 ? Repeatable demo seed

Open [seed.js](server/src/scripts/seed.js) first. This is a local developer command. There is no UI, public registration endpoint or HTTP route for seeding.

1. Run `npm run seed` from the [root](package.json). The [server script](server/package.json) loads the private environment file and runs `seedDemo`.
2. `checkDemoSettings` rejects production mode, any target other than the approved local demo URI and missing or oversized passwords. See [environment placeholders](server/.env.example). A failed check stops the seed with a nonzero exit code.
3. `connectDatabase` prepares the indexes. `seedDemo` checks category slugs. `seedUser` checks normalized email and hashes new passwords with bcrypt. `seedWorker` checks the linked User ID before creating a profile.
4. `seedAcceptedVisit` uses a fixed demo booking ID. On first creation it sets yesterday's noon in Lahore, stored as 07:00 UTC. Its history links the customer request and assigned worker acceptance. Later runs preserve that date and any subsequent decisions.

**Demo.** Run the command twice and refresh Compass after each run. On a fresh demo database both runs yielded 10 accounts, 6 categories, 7 profiles, 1 accepted visit and 0 reviews. All documents matched. The script does not reset existing accounts or edited profiles. Login, role enforcement and completed-booking review permissions are later tasks.

- **Why can the command run twice?** It checks stable identifiers before inserting. Unique indexes also reject duplicate keys.
- **Where are passwords kept?** Local demo passwords stay in the ignored server environment file. MongoDB stores bcrypt hashes only.

FF-103 awaits approval. See [progress](PROGRESS.md) for pending checks.
