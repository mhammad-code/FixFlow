# FixFlow viva guide

## FF-101 — React startup

Open [main.jsx](client/src/main.jsx) first. The browser loads [index.html](client/index.html). React uses `createRoot` and `render` to mount [App.jsx](client/src/App.jsx). The root component App provides routing and session state. AppShell supplies H1 and Home renders H2.

Anyone can open this screen. The root screen has no form. AuthProvider now checks the current session before routing. A missing root element prevents React from mounting.

**Demo.** Run `npm run dev` from the root and open [the local client](http://127.0.0.1:5173). Look for the FixFlow brand in the navbar.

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
3. `connectDatabase` prepares the indexes. `seedDemo` checks category slugs. `seedUser` checks normalized email and hashes new passwords with bcrypt. It renames only the original fictional worker fixtures matching their email, role, ID and previous name. Demo Ali becomes Ali Raza, Demo Bilal becomes Bilal Ahmed and Demo Hasan becomes Hassan Khan. Later runs leave the new names and custom edits alone. `seedWorker` checks the linked User ID before creating a profile.
4. `seedAcceptedVisit` uses a fixed demo booking ID. On first creation it sets yesterday's noon in Lahore, stored as 07:00 UTC. Its history links the customer request and assigned worker acceptance. Later runs preserve that date and any subsequent decisions.

**Demo.** Run the command twice and refresh Compass after each run. On a fresh demo database both runs yielded 10 accounts, 6 categories, 7 profiles, 1 accepted visit and 0 reviews. All documents matched. The script does not reset existing accounts or edited profiles. FF-103 adds login and role checks. Review permissions are planned for FF-303.

- **Why can the command run twice?** It checks stable identifiers before inserting. Unique indexes also reject duplicate keys.
- **Where are passwords kept?** Local demo passwords stay in the ignored server environment file. MongoDB stores bcrypt hashes only.

## FF-103 - Registration

Open [Register.jsx](client/src/pages/auth/Register.jsx). The parent [App.jsx](client/src/App.jsx) uses `GuestRoute` for both account forms. In `handleRegister`, the selected role, name, email and password go to `registerAccount` in [authApi.js](client/src/api/authApi.js), which uses the shared Axios client.

1. `POST /api/auth/register` reaches [app.js](server/src/app.js). [checkOrigin](server/src/middleware/validationMiddleware.js) checks the sending website for all API mutations.
2. [authRoutes.js](server/src/routes/authRoutes.js) limits login and registration to 20 combined attempts per IP per 15 minutes. `validateCredentials` checks allowed fields, email, name, password length and public roles. Signup requires a domain ending such as `.com` or `.edu.pk`. Invalid domains such as `gmail.9`, public admin signup and extra fields return 400.
3. [authController.js](server/src/controllers/authController.js) runs `register`. It hashes the password with bcrypt, saves [User](server/src/models/User.js) and creates a pending, unavailable [WorkerProfile](server/src/models/WorkerProfile.js) for workers. A failed profile insert rolls back just the newly inserted user. [handleError](server/src/middleware/errorMiddleware.js) returns 409 for duplicate email.
4. `safeAccount` returns only ID, name, email and role with 201. `handleRegister` opens Login with the query parameters and passes the account email in React Router state. `handleLogin` uses this email for the first sign-in form. The session cookie is issued after a successful login.

**Demo.** Open [/register](http://127.0.0.1:5174/register) in demo mode and select Worker. `handleRoleChange()` fades the current form out, changes the role, then the layout effect slides the same form back into view. The fields keep entered values and the role outlines stay fixed. Try an address ending in `@gmail.9`, then register a fictional worker with a correctly formatted email. Log in from the next screen and look for pending status.

- **Why hash passwords?** The database can verify a login using bcrypt without keeping the original password.
- **Can a worker approve themselves?** The registration handler accepts no approval field. The profile defaults to pending.
- **When does the session begin?** After Login verifies the password. Signup only creates the account.
- **What if the browser fills an older account?** The signup redirect uses the newly registered email from route state for the request, even if the browser changes the email field. The server checks the password against that account.

## FF-401 - Explain the automated API checks

Open [server/tests/api.test.mjs](server/tests/api.test.mjs). `test.before` verifies that a newly named local database is empty, creates the real model indexes, and starts Express on an available loopback port. The `api` helper sends HTTP requests through the real routes, middleware, and controller functions to those models. `loginRegisteredAccount` checks that sign-up issues no cookie and signs in to exercise protected routes. `test.after` removes the database created for that run.

**Demo.** With local MongoDB running, execute `npm.cmd test`. Show the concurrent booking assertions and trace them to `createBooking` in [bookingController.js](server/src/controllers/bookingController.js) and the slot index in [Booking.js](server/src/models/Booking.js).

- **Why create the indexes in the test?** The real unique index is what prevents two simultaneous requests from holding the same slot.
- **How do the tests protect demo data?** They use a new, empty local database and refuse database URI overrides.

## FF-403 - Run the production build locally

Open [server.js](server/src/server.js). `startServer` calls `serveProductionClient` in production, connects to MongoDB and starts Express. The browser downloads the built React assets from Express. API requests stay on the same origin and still use the normal middleware, session cookie, controllers and models.

**Demo.** Follow the [local production steps](README.md#local-production-build), sign in, and reload a dashboard directly. Check `/api/health` for MongoDB readiness.

- **Why does a direct dashboard reload work?** Express sends the React entry page for browser routes, and React Router restores the session and opens the requested page.
- **What does the demo need offline?** After installation and seeding, it needs Node and local MongoDB. Its fonts, photos and API are served locally.

## FF-103 - Login

Open [Login.jsx](client/src/pages/auth/Login.jsx). Trace `handleLogin` to [AuthContext.login](client/src/context/AuthContext.jsx), [loginAccount](client/src/api/authApi.js), `POST /api/auth/login`, [authRoutes.js](server/src/routes/authRoutes.js) and [authController.login](server/src/controllers/authController.js). Login keeps the previous email format rule for existing accounts. The controller looks up [User](server/src/models/User.js) by normalized email and uses `bcrypt.compare`. A mismatch returns 401 with the same message for either credential.

For an unknown email, `login` compares the submitted password against a public placeholder bcrypt hash with the same cost as new account hashes. Both login failures return the same response, and only a real account can receive a session.

[setSessionCookie](server/src/middleware/authMiddleware.js) signs a two-hour JWT containing the account ID and session version. The cookie is HTTP-only, SameSite Lax, scoped to /api and Secure in production. The JSON response carries only safe account fields. React stores the account in memory. Demo mode uses a different cookie name and audience.

Fresh Login fields start blank. `enableLoginEditing` unlocks them when a visitor focuses or clicks a field. The browser can use the `username` and `current-password` hints to offer its saved logins. `handleLogin` submits the fields when the user clicks Log in. After registration, Login still locks the new account's email from route state.

**Demo.** Use [the demo instructions](README.md) to sign in at [/login](http://127.0.0.1:5173/login) with each seeded role. Expect its own dashboard. Customer return paths accept only local /workers/ URLs with a 24-digit hexadecimal ID. The worker profile page and the end-to-end return demonstration await a later task.

- **Where does the browser store the JWT?** In an HTTP-only cookie, inaccessible to page JavaScript.
- **How is the role determined?** Express reads the saved User role. The login form has no role choice.

## FF-103 - Restore and authorize a dashboard

Open [App.jsx](client/src/App.jsx). [AuthProvider](client/src/context/AuthContext.jsx) calls `restoreSession` in the background while public routes render. `SessionBoundary` waits on account routes before applying guest and role guards. [getSession](client/src/api/authApi.js) sends `GET /api/auth/me` through [authRoutes.js](server/src/routes/authRoutes.js). [requireAuth](server/src/middleware/authMiddleware.js) verifies the cookie signature, audience and expiry, reads [User](server/src/models/User.js) and matches sessionVersion. [getCurrentUser](server/src/controllers/authController.js) returns the safe fields. A 401 means guest. A connection error gives a retry action on account routes.

`ProtectedDashboard` sends guests opening `/admin` to [Login](client/src/pages/auth/Login.jsx) with an administrator sign-in message. Signed-in customers and workers see [AdminAccessDenied](client/src/pages/admin/AdminAccessDenied.jsx). For dashboard data, [getDashboard](client/src/api/dashboardApi.js) calls [dashboardRoutes.js](server/src/routes/dashboardRoutes.js), which runs `requireAuth`, then `checkDashboardRole` and [requireRole](server/src/middleware/roleMiddleware.js). A role mismatch returns 403. [dashboardController.getDashboard](server/src/controllers/dashboardController.js) takes the account from the verified session and looks up [WorkerProfile](server/src/models/WorkerProfile.js) by that user's ID for worker approval status. These requests change no records.

**Demo.** Sign in as a worker, type `/admin` and use Back to Dashboard after seeing the access error. Sign in as admin and refresh `/admin`. Chrome and the local API verified guest, customer, worker and admin results with disposable accounts.

- **Why check the role twice?** React directs navigation. Express decides whether to release data even if someone sends a request directly.
- **Can a pending worker log in?** Yes. Approval for receiving bookings is separate from account access.

## FF-103 - Logout

Open [App.jsx](client/src/App.jsx) at `DashboardAccount.handleLogout`. [AuthContext.logout](client/src/context/AuthContext.jsx) calls [logoutAccount](client/src/api/authApi.js). `POST /api/auth/logout` passes [checkOrigin](server/src/middleware/validationMiddleware.js) and [requireAuth](server/src/middleware/authMiddleware.js) through [authRoutes.js](server/src/routes/authRoutes.js). The [logout controller](server/src/controllers/authController.js) increments sessionVersion for the authenticated [User](server/src/models/User.js), calls `clearSessionCookie` and returns 204. React clears the account and redirects to login. A 401 also clears stale client state. Other failures display an error.

**Demo.** Select Log out on a dashboard. Show the login screen. All three logouts passed. Expiry and replay tests are reserved for T02.

- **Why increment the version?** Older signed tokens no longer match the database.
- **Does this affect other sessions?** Yes. Earlier cookies for that account in the same database become invalid.

## FF-104 H1 - Navbar

Open [Navbar.jsx](client/src/components/common/Navbar.jsx) first. In [App.jsx](client/src/App.jsx), the parent layout [AppShell.jsx](client/src/components/common/AppShell.jsx) renders one Navbar above its Outlet. The homepage [Home.jsx](client/src/pages/Home.jsx) and the role dashboards share that layout. The login and registration screens keep their own layout.

**Branding.** [Logo.jsx](client/src/components/common/Logo.jsx) renders the two-color name and [FF roofline](client/src/assets/images/fixflow.svg). Navbar wraps Logo in the Home link. The image has empty alt text because the visible name already labels the link. [index.html](client/index.html) uses the same SVG as the favicon. No API or database call is needed.

- [index.css](client/src/index.css) supplies colors, spacing, local typography and reduced motion. Below 1024 px the toggle controls the menu. Its aria-expanded value follows React state. `closeMenu` runs on link selection. `handleEscape` closes the menu and focuses the toggle.
- [useAuth](client/src/context/AuthContext.jsx) provides the restored user. Guests see Login and Sign Up. The dashboard link uses the stored account role. `ProtectedProfile` checks for a signed-in user. The server still checks private requests. Ordinary links change the URL without a database write.
- `Navbar.handleLogout` calls `logout` in [AuthContext.jsx](client/src/context/AuthContext.jsx), then [logoutAccount](client/src/api/authApi.js). [POST /api/auth/logout](server/src/routes/authRoutes.js) uses [checkOrigin](server/src/middleware/validationMiddleware.js) and [requireAuth](server/src/middleware/authMiddleware.js). The [logout controller](server/src/controllers/authController.js) increments sessionVersion on [User](server/src/models/User.js) and clears the cookie. On failure the navbar shows an alert.

**Demo.** Open [the demo homepage](http://127.0.0.1:5174/). On a narrow screen, focus the menu, press Enter, Tab and Escape. Use Login with a demo account and show the changed actions. Services opens the directory and Profile opens account settings. How It Works opens H5. Become a Professional opens H6.

- **Why use AppShell?** It renders navigation once while React Router swaps the page in the Outlet.
- **Does hiding an action enforce permissions?** No. Express checks the authenticated account and role before returning protected dashboard data.

## FF-104 H2 - Hero

Open [Hero.jsx](client/src/components/home/Hero.jsx) at the `Hero` function. [Home.jsx](client/src/pages/Home.jsx) renders it inside the main element below the shared [AppShell](client/src/components/common/AppShell.jsx) header.

- The heading and single action are public. React Router's Link opens /services via [App.jsx](client/src/App.jsx). It requires no account or booking write.
- [index.css](client/src/index.css) sets fluid heading sizes and theme overlays for a full-bleed photograph. `Hero` uses local desktop and phone image variants through a `picture` element. See the [photo credit](README.md).
- [Global typography](client/src/index.css) uses local Archivo Variable for headings and actions, including its italic face for the emphasized hero word. DM Sans covers body text and inputs. The logo keeps Space Grotesk 700. See the UI-01 walkthrough below.

**Demo.** Open the [demo homepage](http://127.0.0.1:5174/), compare the desktop and phone crops, and click Book a Service to open /services.

- **Why use a separate mobile image source?** The portrait crop frames the worker and tool on a narrow screen and reduces the image download.
- **What does clamp() do?** It lets text scale with the viewport between a minimum and a maximum size.

## FF-104 H3 - Popular Services

Anyone can browse available services. Open [PopularServices.jsx](client/src/components/home/PopularServices.jsx) first and find loadServices().

1. [Home.jsx](client/src/pages/Home.jsx) renders PopularServices() below Hero(). Its effect starts loadServices() and cancels the request if the visitor leaves.
2. [categoryApi.js](client/src/api/categoryApi.js) calls getCategories() through the [shared client](client/src/api/http.js) to request GET /api/categories.
3. [app.js](server/src/app.js) mounts [categoryRoutes.js](server/src/routes/categoryRoutes.js). The public GET route calls listCategories() in [categoryController.js](server/src/controllers/categoryController.js).
4. The controller uses [Category.js](server/src/models/Category.js) to find active records. It returns name, slug and iconKey. There is no form input, login requirement or database write.
5. PopularServices() uses servicePhotos to order recognized slugs and choose the matching local JPEG from the supplied archive. Missing categories are skipped. It shows a message while loading, if no matches exist or if the request fails.
6. [ServiceCard.jsx](client/src/components/home/ServiceCard.jsx) shows the photo with an empty alt attribute because the adjacent service name already labels the link. It links to /services with the encoded slug. [index.css](client/src/index.css) controls columns, focus and hover. The service-card-photo wrapper clips the 1.04x zoom so the image stays above its DM Sans 500 label. CSS dims only the three brighter photos. Reduced motion disables the 250ms animation. The directory in [App.jsx](client/src/App.jsx) is still a placeholder.

**Demo.** Open the [demo homepage](http://127.0.0.1:5174/), inspect the [categories response](http://127.0.0.1:5174/api/categories), then tab to Electrician and press Enter. Check that the URL ends in /services?category=electrical.

- **Why use a slug?** It is a unique URL key that can stay the same when a display name changes.
- **Why filter active records on the server?** Every client receives only available categories, even when calling the endpoint directly.

## FF-104 H4 - Featured Professionals

Anyone can view up to three public worker summaries. Open [FeaturedProfessionals.jsx](client/src/components/home/FeaturedProfessionals.jsx) first and find loadProfessionals().

1. [Home.jsx](client/src/pages/Home.jsx) renders FeaturedProfessionals() after PopularServices(). Its effect runs loadProfessionals() and cancels the request when the visitor leaves.
2. [workerApi.js](client/src/api/workerApi.js) uses getWorkers() and the [shared client](client/src/api/http.js) to request GET /api/workers. [app.js](server/src/app.js) mounts [workerRoutes.js](server/src/routes/workerRoutes.js), which calls listWorkers() in [workerController.js](server/src/controllers/workerController.js).
3. This public read requires no login or form input. [WorkerProfile](server/src/models/WorkerProfile.js) supplies approval, availability, experience, location and visit fee. MongoDB keeps approved, available profiles linked to a worker [User](server/src/models/User.js) and an active [Category](server/src/models/Category.js).
4. MongoDB matches [Review](server/src/models/Review.js) records by workerId against the profile's userId. It averages ratings and counts reviews. Highest rating comes first, then most reviews, then name and user ID for a stable order. In fixflow_demo only, the alphabetical tie breaker ignores the Demo prefix. The server returns at most three summaries with only public fields. No account credentials, contact details or review comments are sent.
5. React handles loading, empty and failed requests. [WorkerCard.jsx](client/src/components/common/WorkerCard.jsx) renders WorkerCard() for each result. WorkerAvatar() derives initials from the first and last words of the stored name. For a verified portrait, use a local worker-*.jpg, .jpeg, .png or .webp file in [images](client/src/assets/images) and store its filename in WorkerProfile.imageKey. The controller restricts the filename format. The card uses a bundled image if found and shows initials if it is missing or fails to load. A reviewed worker gets a gold star, average and count. Zero reviews show a charcoal New badge. All three featured names are fictional in the demo. [index.css](client/src/index.css) controls layout and hover.
6. [App.jsx](client/src/App.jsx) accepts /workers/:id using the worker account ID and /services for View all. Both destinations are placeholders until their own tasks. No booking or database write occurs.

**Demo.** Open the [demo homepage](http://127.0.0.1:5174/) and compare the cards with the [worker response](http://127.0.0.1:5174/api/workers). Tab to View Profile, press Enter and compare the ID in the URL. Return home and activate View all.

- **Why join reviews using userId?** Review.workerId references the worker account. The profile has a separate document ID.
- **Why show New?** Without reviews there is no average. Showing zero stars would imply a rating that nobody gave.

## FF-104 H5 - How It Works

Open [HowItWorks.jsx](client/src/components/home/HowItWorks.jsx) first. Anyone can read the three steps on the homepage.

1. [Home.jsx](client/src/pages/Home.jsx) renders HowItWorks() below FeaturedProfessionals(). The steps array stores each title, description and Lucide icon. map() renders an ordered list and padStart() formats the numbers.
2. [Navbar.jsx](client/src/components/common/Navbar.jsx) already links to /#how-it-works. React Router opens the homepage if needed. useLocation() lets the shared effect in Home() detect this URL, focus the section and call scrollIntoView(). ResizeObserver checks for late-loading cards moving the target down.
3. [index.css](client/src/index.css) stacks the steps below 768px and uses equal columns on larger screens. The scroll is instant when reduced motion is enabled. The steps explain booking without submitting a request. No API, validation, login or database operation is needed for this section.

**Demo.** Open [Services](http://127.0.0.1:5174/services), select How It Works from the menu and check the [homepage anchor](http://127.0.0.1:5174/#how-it-works). Show the same steps on a phone.

- **Why use map()?** One template renders all three steps in order, so changing a description only requires editing the array.
- **Why handle the hash in Home()?** Both homepage anchors can use the same focus and scroll logic after React renders their sections.

## FF-104 H6 - Become a Professional

Open [BecomeProfessional.jsx](client/src/components/home/BecomeProfessional.jsx) first. BecomeProfessional() calls useAuth() to read the current user and chooses one action.

1. [Navbar.jsx](client/src/components/common/Navbar.jsx) links to /#become-a-professional. [Home.jsx](client/src/pages/Home.jsx) renders the banner after HowItWorks() and scrolls to the focused section. [index.css](client/src/index.css) stacks the banner on phones.
2. [AuthContext.jsx](client/src/context/AuthContext.jsx) restores the existing session through restoreSession() and [getSession()](client/src/api/authApi.js). The banner makes no separate API request or database write.
3. Guests follow a Link to [worker registration](http://127.0.0.1:5174/register?role=worker). [Register.jsx](client/src/pages/auth/Register.jsx) reads the query with useSearchParams(). Only worker preselects Worker. The user can still change that choice. Only submitting handleRegister() starts the existing FF-103 validation and registration flow. A new worker needs approval.
4. Workers follow /worker. ProtectedDashboard() in [App.jsx](client/src/App.jsx) checks the role and the dashboard request remains server-protected. Customers and admins see guidance to register a separate worker account with a different email. Their roles remain unchanged.

**Demo.** Open [the banner](http://127.0.0.1:5174/#become-a-professional) as a guest and check the selected radio without submitting. Then use the existing worker, customer and admin demo logins and return home to compare the action.

- **Does role=worker grant permissions?** No. It selects a form option. The server validates registration and checks access.
- **Why use useAuth()?** It shares the restored account with the banner, so the banner can show the correct action without fetching another copy.

### Temporary homepage color comparison

Open [cream-preview.html](client/cream-preview.html) to see the CSS variables and the original logo paths recolored in memory. [Open the demo preview](http://127.0.0.1:5174/cream-preview.html) and compare with the [default homepage](http://127.0.0.1:5174/). Both use [main.jsx](client/src/main.jsx) and [Home()](client/src/pages/Home.jsx). The preview sets the homepage URL before React starts. Reloading returns to the default entry. There are no new API calls, permissions or stored preferences.

- **How is the comparison isolated?** Only the preview entry loads the cream variables and color overrides.
- **Why use a darker orange for links?** It provides stronger text contrast on cream and white surfaces.

## Dual Theme (Dark and Warm Cream)

Anyone can switch between Dark and Warm Cream mode from the Navbar (or the Login and Register headers). Open [ThemeContext.jsx](client/src/context/ThemeContext.jsx) first.

1. Before React mounts, [index.html](client/index.html) loads [theme-init.js](client/public/theme-init.js), which checks `localStorage.getItem('fixflow-theme')`. If nothing valid is saved, it checks `prefers-color-scheme: dark` and sets `document.documentElement.dataset.theme` to `'dark'` or `'cream'`. The local script runs before paint under the production content security policy.
2. [main.jsx](client/src/main.jsx) wraps `<App />` in `ThemeProvider`. `ThemeContext.jsx` reads the initial `dataset.theme` and exposes `{ theme, toggleTheme }` via `useTheme()`. Calling `toggleTheme()` updates the DOM attribute, React state and `localStorage` (wrapped in `try/catch` so blocked storage still switches for the current visit).
3. [ThemeToggle.jsx](client/src/components/common/ThemeToggle.jsx) renders a keyboard-accessible button showing a Sun icon in dark mode and a Moon icon in cream mode, with a descriptive `aria-label` and `title`. It is placed in [Navbar.jsx](client/src/components/common/Navbar.jsx), [Login.jsx](client/src/pages/auth/Login.jsx) and [Register.jsx](client/src/pages/auth/Register.jsx). Dashboards inherit the navbar toggle through `AppShell`.
4. [index.css](client/src/index.css) defines dark CSS variables on `:root` and Warm Cream overrides on `:root[data-theme="cream"]`. All sections read those variables, so no component needs separate theme conditionals. Transitions run for 220ms only when `prefers-reduced-motion: no-preference` matches. No API call, authentication or database write is needed.

**Demo.** Click the Sun/Moon toggle in the Navbar, reload the page and confirm the selected theme persists. Check Login and Register as well.

- **Why set `dataset.theme` in `index.html` instead of `useEffect`?** Setting it before CSS and React load avoids a brief flash of the wrong background color.
- **What happens if a browser blocks `localStorage`?** The `try/catch` block catches the error, and the user can still toggle themes for the current visit.

## FF-104 H7 - Footer

Open [Footer.jsx](client/src/components/common/Footer.jsx) first. [AppShell.jsx](client/src/components/common/AppShell.jsx) renders `<Footer />` once below `<Outlet />`, so the homepage and all shell routes share it automatically.

1. `Footer()` reuses [Logo.jsx](client/src/components/common/Logo.jsx) wrapped in a React Router `<Link to="/">`.
2. `quickLinks` and `serviceLinks` render two labeled `<nav>` lists using `map()`. Service links pass the encoded category slug to `/services?category=<slug>`, matching H3.
3. The public Contact section uses a WhatsApp click-to-chat link for the phone number and a `mailto:` link for the supplied email address.
4. `new Date().getFullYear()` keeps the copyright year current automatically. Styling in [index.css](client/src/index.css) uses CSS variables only, so Dark and Warm Cream modes both work with no extra JS. No API call, authentication or database write is needed.

**Demo.** Scroll to the bottom of the homepage in Dark and Warm Cream modes, click a service link (for example `Plumber`) and check that the URL ends in `/services?category=plumbing`. Check on mobile width (360px/390px) that columns stack cleanly.

- **Why use `import.meta.env.DEV` for placeholders?** It lets students review the footer layout locally while ensuring unverified contact details never appear in a production build.
- **Why render `Footer` in `AppShell` instead of `Home`?** Every main page shares one footer automatically without duplicating markup.

## FF-105 - Professional profile, slot picker and booking

Open [WorkerProfile.jsx](client/src/pages/WorkerProfile.jsx) or [BookService.jsx](client/src/pages/customer/BookService.jsx) first. Anyone can view an approved profile; only signed-in customers can book a visit.

1. **Profile:** [WorkerProfile.jsx](client/src/pages/WorkerProfile.jsx) calls `getWorker` in [workerApi.js](client/src/api/workerApi.js) (`GET /api/workers/:id`). `getWorker` in [workerController.js](server/src/controllers/workerController.js) checks `approval: 'approved'` and `available: true`, reads [WorkerProfile](server/src/models/WorkerProfile.js) and aggregates [Review](server/src/models/Review.js) ratings.
2. **Slots:** [SlotPicker.jsx](client/src/components/common/SlotPicker.jsx) offers the next 14 days in `Asia/Karachi` and calls `getWorkerSlots` (`GET /api/workers/:id/slots?date=YYYY-MM-DD`). `getSlots` builds hourly slots from `09:00` to `17:00` PKT, skips past times and unavailable weekdays, and removes hours already held in [Booking](server/src/models/Booking.js) (`slotHeld: true`).
3. **Create booking:** Submitting [BookService.jsx](client/src/pages/customer/BookService.jsx) calls `createBooking` in [bookingApi.js](client/src/api/bookingApi.js) (`POST /api/bookings`). [bookingRoutes.js](server/src/routes/bookingRoutes.js) runs `requireAuth` and `requireRole('customer')`. `createBooking` in [bookingController.js](server/src/controllers/bookingController.js) re-validates the future hour slot, reads `categoryId` and `visitFeePKR` from MongoDB, and saves a `pending` booking with `slotHeld: true` and its first `history` entry.
4. **Conflict handling:** If two customers submit the same hour together, MongoDB's unique partial index rejects the second write with code `11000`. [errorMiddleware.js](server/src/middleware/errorMiddleware.js) turns that into HTTP `409 SLOT_TAKEN`, and `BookService.jsx` refreshes the slot list.
5. **Persistence check:** After redirecting to `/customer`, [App.jsx](client/src/App.jsx) calls `listBookings` (`GET /api/bookings`) so the saved booking remains visible after a full page refresh.

**Demo.** Open an approved worker profile from the homepage, click **Log in to Book** (or **Book a Visit** if signed in as a customer), pick an open future hour, enter an address and issue, click **Confirm Booking**, then refresh `/customer`.

- **Why does `createBooking` read the fee again from MongoDB?** A browser request can be edited or outdated, so the server always saves the real current `visitFeePKR` from `WorkerProfile`.
- **How does `FixFlow` prevent double booking?** The `Booking` model defines a unique partial index on `(workerId, scheduledAt)` where `slotHeld: true`, so MongoDB allows only one active booking per worker per hour.

## FF-201 - Service directory search, filters and sorting

Open [Services.jsx](client/src/pages/Services.jsx) and [FilterBar.jsx](client/src/components/common/FilterBar.jsx) first. Anyone can search and filter approved workers on `/services`.

1. **URL state:** `Services()` reads filters and page from `useSearchParams()`. `changePage` preserves the filters in the URL. `handleFilterChange` resets the page when the search changes.
2. **API call:** `Services()` loads dropdown options from `getCategories()` (`GET /api/categories`) and fetches matching workers and pagination metadata using `getWorkerPage(params, signal)` in [workerApi.js](client/src/api/workerApi.js) (`GET /api/workers`).
3. **Server filtering:** `listWorkers` in [workerController.js](server/src/controllers/workerController.js) escapes user search text with `escapeRegex`, applies `$match` filters for approved/available profiles, city, area, fee, category slug and search term, computes ratings from [Review](server/src/models/Review.js), applies `minRating` and `sort`, and returns `{ data, meta }` using `$facet`.
4. **States:** React shows loading, error with **Retry**, empty state with **Reset filters**, or the responsive `<WorkerCard />` grid with result count. Styling uses existing Dark and Warm Cream CSS variables.
5. **Search time limit:** `listWorkers` gives the MongoDB directory query five seconds. [handleError](server/src/middleware/errorMiddleware.js) returns a safe 503 if MongoDB reaches its query limit, and the directory offers Retry.

**Vercel trace.** Open [vercel.json](vercel.json) first. It rewrites `/api` requests to [the API function](api/entry.mjs), where `handler` restores the endpoint path, validates deployment settings, waits for `connectDatabase`, then passes the request to the same Express `app`. Check `/api/health` after deployment to verify the database connection.

**Demo.** Click a service card on the homepage (for example `Plumber`), add a city (`Lahore`) and max fee (`1000`), and switch sort to `Fee: Low to high`. The active fields are highlighted. Refresh to show filters persist, then click **Reset filters** beside the filter heading.

- **Why does the page reset after changing a filter?** The new search can return fewer pages. Starting at page one shows its first available results.

- **Why keep filters in the URL?** Refreshing the browser, clicking Back, or sharing a link keeps the exact search results without extra storage.
- **Why escape search text before creating a `RegExp`?** So special characters like `(` or `.` cannot crash the regex or change the query unexpectedly.

## FF-202 - Personal details, worker profile and schedule controls

Open [Profile.jsx](client/src/pages/Profile.jsx) first. All signed-in users can edit their own name and phone; workers also manage their service profile, visit fee, availability toggle and working days.

The Personal Details form is shared by customers, workers and administrators. [index.css](client/src/index.css) keeps its fields in a compact desktop row and stacks them on phones.

1. **Personal details:** `Profile()` loads the saved fields through `getMyProfile` in [userApi.js](client/src/api/userApi.js). `handleAccountSave` waits for a successful load, then calls `updateMyProfile` (`PATCH /api/users/me`). [userRoutes.js](server/src/routes/userRoutes.js) runs `requireAuth`, and `updateProfile` in [userController.js](server/src/controllers/userController.js) updates only allowlisted `name` and `phone` fields on [User](server/src/models/User.js).
2. **Worker profile & schedule:** For workers, `Profile()` calls `getOwnWorkerProfile` (`GET /api/worker/profile`) and `updateWorkerProfile` (`PATCH /api/worker/profile`) in [workerApi.js](client/src/api/workerApi.js). [app.js](server/src/app.js) protects both with `requireAuth` and `requireRole('worker')`.
3. **Safety rules:** `updateWorkerProfile` in [workerController.js](server/src/controllers/workerController.js) validates category, fee, experience, working days (`0`–`6`) and boolean availability. Workers cannot edit `approval` directly; only a `rejected` worker sending `resubmit: true` resets approval to `pending`. Changing availability or weekdays never deletes existing [Booking](server/src/models/Booking.js) records.
4. **Profile photo:** `handlePhotoSelection` in [Profile.jsx](client/src/pages/Profile.jsx) checks the selected file. [WorkerPhotoCrop](client/src/components/common/WorkerPhotoCrop.jsx) uses `drawPhotoCrop` for the preview, and `saveCrop` exports the square image. `handlePhotoUpload` calls `uploadWorkerPhoto` in [workerApi.js](client/src/api/workerApi.js). The worker-only `PUT /api/worker/profile/photo` is rate-limited and [workerPhotoController.uploadWorkerPhoto](server/src/controllers/workerPhotoController.js) validates, re-encodes and saves the JPEG on [WorkerProfile](server/src/models/WorkerProfile.js) using the signed-in worker's ID.

**Demo.** Sign in as a demo worker, open `/profile`, uncheck a working day (or toggle off **Available for new bookings**), save, and inspect that worker's slots in `/book/:workerId`. Existing bookings remain intact.

- **Does turning off availability delete existing appointments?** No. It only prevents new bookings and hides future slots from customers.
- **Can a worker approve themselves via `PATCH /api/worker/profile`?** No. The controller ignores any direct `approval` field and only allows a `rejected` worker to resubmit back to `pending`.
- **Why is Save details disabled after a failed load?** The form could otherwise send an empty phone field and overwrite the existing number. Refreshing lets the form load the saved value first.
- **When is the photo uploaded?** When the worker clicks Save cropped photo. Preview and cancel happen inside the browser.
- **Can a customer replace a worker's photo?** No. The upload route requires a worker session, and the controller uses that session's account ID.

**Photo demo.** Open the worker's `/profile`, choose a photo, adjust zoom and position, and save the crop. Open the approved worker's public profile to see the larger portrait.

## API cache policy and request limits

Open [app.js](server/src/app.js) first. It sets `Cache-Control: no-store` on API responses and calls `setBrowserSecurityHeaders` from [securityMiddleware.js](server/src/middleware/securityMiddleware.js). Authorization still runs on each protected endpoint. `limitRequests` uses the verified account ID for booking creation and photo uploads. Rate-limit events and unexpected API failures emit redacted server logs.

**Demo.** Inspect a private API response in Network to see `no-store`. Run the isolated API checks to confirm the booking and photo limits return 429.

- **Why use no-store on private API responses?** It directs browsers and intermediaries to avoid storing account and booking details.
- **Why limit photos by account?** It bounds repeated image processing by the same worker and gives different signed-in workers separate quotas.

## FF-203 - Booking validation and double-booking conflict handling

Open [bookingController.js](server/src/controllers/bookingController.js) and [errorMiddleware.js](server/src/middleware/errorMiddleware.js) first.

1. **Client guard:** `buildWorkingDates` in [SlotPicker.jsx](client/src/components/common/SlotPicker.jsx) filters the Pakistan date window using the worker's saved `availableWeekdays`. `getWorkerSlots` then retrieves open hours from the server. `handleSubmit` in [BookService.jsx](client/src/pages/customer/BookService.jsx) requires a selected slot and refreshes the picker on HTTP `409`.
2. **Server guards:** `createBooking` rejects invalid IDs, self-bookings, past/off-hour/out-of-range slots, unavailable weekdays, and non-approved workers. It ignores client-sent `feePKR`, `status` or `slotHeld`.
3. **Database guarantee:** The unique partial index on `(workerId, scheduledAt)` where `slotHeld: true` in [Booking.js](server/src/models/Booking.js) lets only one concurrent insert succeed. The second fails with MongoDB code `11000`.
4. **Conflict response:** `handleError` in [errorMiddleware.js](server/src/middleware/errorMiddleware.js) checks `keyPattern`, `keyValue`, and the index name to return HTTP `409` with `code: 'SLOT_TAKEN'`.

**Demo (verified on `fixflow_test`).** Running two simultaneous inserts for the same worker and future hour produced `fulfilled: 1, rejected: 1 (11000)` → HTTP `409 SLOT_TAKEN`, and releasing the slot (`slotHeld: false`) allowed rebooking the same hour.

- **Why isn't checking `Booking.findOne()` before `Booking.create()` enough?** Two requests can both see no booking at the same millisecond and both insert. Only a database unique index guarantees one winner.
- **Why use a partial index with `slotHeld: true`?** So cancelled and rejected visits remain in history while freeing that hour for another customer.

## FF-204 - Booking lifecycle, cancellation, history and timeline

Open [bookingController.js](server/src/controllers/bookingController.js) and [BookingDetails.jsx](client/src/pages/BookingDetails.jsx) first.

1. **Actions:** [BookingCard.jsx](client/src/components/common/BookingCard.jsx) and [BookingDetails.jsx](client/src/pages/BookingDetails.jsx) call [getAllowedBookingActions](client/src/components/common/bookingActions.js). Worker acceptance shows Awaiting customer confirmation. The booking owner can confirm or decline before the visit time. Only a pending request can be cancelled. Confirmed visits can be started by the assigned worker once the visit time arrives.
2. **Atomic updates:** Clicking an action calls `updateBookingStatus` (`PATCH /api/bookings/:id/status`). `updateBookingStatus` checks `TRANSITIONS[action]`, verifies ownership (`workerId` or `customerId`), and runs `Booking.findOneAndUpdate` with conditions on `_id`, owner, allowed `status`, and time. It appends `{ status, actorId, time }` to `history` in the **same atomic operation**.
3. **Releasing slots:** `reject`, `cancel` and `decline` set `slotHeld: false` in the same update, so the hour becomes bookable again while preserving history.
4. **Privacy:** `getBooking` (`GET /api/bookings/:id`) returns the address and phone to the owner and admin. The assigned worker sees them after customer confirmation. Previously accepted visits already count as confirmed.

**Demo.** In separate customer and worker sessions, send a request on a saved working day. Accept it as the worker, then confirm it as the customer. Check the status timeline and try a separate decline to see the slot become available. For the start and completion steps, use the seeded past-start confirmed visit.

- **What prevents a stale double click from jumping two statuses at once?** `findOneAndUpdate` matches the exact allowed current `status`; the second request finds no matching document and returns HTTP `409`.
- **Can a worker start a future visit early?** No. The server requires `scheduledAt <= now` for `start`.
- **Can a worker start without customer confirmation?** No. The server requires the confirmed `accepted` state and the assigned worker.

Both dashboards call [useBookingRefresh](client/src/hooks/useBookingRefresh.js) to reload their booking list and totals when the tab regains focus or every 20 seconds while visible. A successful action also refreshes the sender's dashboard immediately.

## FF-205 - Customer and worker dashboards

Open [CustomerDashboard.jsx](client/src/pages/customer/CustomerDashboard.jsx), [WorkerDashboard.jsx](client/src/pages/worker/WorkerDashboard.jsx) and [dashboardController.js](server/src/controllers/dashboardController.js).

1. **Totals from MongoDB:** `getDashboard` (`GET /api/dashboard`) calls `getBookingSummary` using `Booking.aggregate()` grouped by `status`. It calculates exact counts across **all** matching bookings in MongoDB — not just the rows currently filtered on screen.
2. **Completed visit fees:** For workers, `completedFeesPKR` sums the immutable `feePKR` snapshot from every booking whose status is `completed`.
3. **Interactive dashboards:** Both dashboards support status filter tabs (`GET /api/bookings?status=...`) and automatically refresh counts + list after every booking action. Workers also get an inline **Available: ON/OFF** toggle (`PATCH /api/worker/profile`) and approval status badge.
4. **Customer booking order:** [listBookings](server/src/controllers/bookingController.js) filters to the signed-in customer's own requests, then sorts by `createdAt` newest first before applying the limit. `scheduledAt` still supplies the displayed appointment date. Demo by making a new request for an earlier visit date and checking that it appears first in All and Pending.
5. **Worker booking order and timeline:** [WorkerDashboard.jsx](client/src/pages/worker/WorkerDashboard.jsx) calls `listBookings` through [bookingApi.js](client/src/api/bookingApi.js). The controller filters by the signed-in worker and selected status, then sorts by `createdAt` newest first before applying the 50-row limit. In [BookingDetails.jsx](client/src/pages/BookingDetails.jsx), the last history entry matching the current status uses `aria-current="step"` and an orange badge. Demo by opening the worker's All and Pending tabs, then checking the highlighted step in a booking's details.

**Demo.** Open `/customer` and `/worker` after completing a visit and verify that the **Completed** count and **Completed visit fees** total match the database records.

- **Why compute totals on the server with `$group`?** So dashboard numbers stay exact even when a user filters the list to one status or has more than 50 bookings.
- **Why does `completedFeesPKR` sum `booking.feePKR` instead of `workerProfile.visitFeePKR`?** Because a worker may change their fee later, and completed totals must reflect the fee agreed for each visit.

## FF-301 - Worker applications, admin approval and resubmission

Open [AdminDashboard.jsx](client/src/pages/admin/AdminDashboard.jsx) and [adminController.js](server/src/controllers/adminController.js) first. Only administrators can access `/api/admin/*`.

1. **Review queue:** `AdminDashboard()` calls `getAdminWorkers(activeTab)` (`GET /api/admin/workers?approval=...`). `listAdminWorkers` returns worker details, completeness flag, approval status and any rejection reason.
2. **Approve or reject:** Clicking **Approve** or submitting **Confirm Reject** calls `updateWorkerApproval` (`PATCH /api/admin/workers/:id/approval`). `updateApproval` verifies admin role via [adminRoutes.js](server/src/routes/adminRoutes.js). Approving requires a complete profile (category, city, area, fee, working days) and clears any old rejection reason. Rejecting requires a 3–300 character reason and sets `available: false`.
3. **Resubmission:** Rejected workers see the reason on `/worker` and `/profile`. After fixing their profile, clicking **Resubmit for approval** sends `resubmit: true` to `PATCH /api/worker/profile`, moving `rejected` back to `pending`. Public queries (`GET /api/workers`, `GET /api/workers/:id`) always filter to `approval: 'approved'`.

**Demo.** Sign in as `admin@fixflow.example`, open `/admin`, reject the pending worker with a short reason, then approve them once complete and search for them on `/services`.

- **Can a customer call `PATCH /api/admin/workers/:id/approval` directly?** No. `requireRole('admin')` in `adminRoutes.js` rejects non-admins with HTTP `403`.
- **Why hide pending workers on the server instead of React?** So nobody can read an unapproved profile or book them even by calling the API directly.

## FF-302 - Admin monitoring, user directory and summary counts

Open [AdminDashboard.jsx](client/src/pages/admin/AdminDashboard.jsx) and [adminController.js](server/src/controllers/adminController.js).

1. **Totals:** `getDashboard` (`GET /api/dashboard`) counts users by role, worker profiles by approval status, and booking totals / completed visit fees across the whole database.
2. **User directory & bookings:** `listAdminUsers` (`GET /api/admin/users`) requires an admin and returns account fields such as `name`, `email`, `role` and `createdAt`. `GET /api/bookings` returns all matching bookings for admins and scopes customer and worker results to their own accounts.
3. **Directory filters:** Open Admin Dashboard → Users. Customers is selected first. Click Workers to replace the list below. `loadSectionData` in [AdminDashboard.jsx](client/src/pages/admin/AdminDashboard.jsx) calls [getAdminUsers](client/src/api/adminApi.js) with the selected role and the request's abort signal. Each admin-only request returns up to 100 accounts for that role.

- **Are password hashes ever returned in `/api/admin/users`?** No. `.select('name email role createdAt')` explicitly excludes them.
- **How does the admin filter bookings?** Open Admin Dashboard → Bookings and select Pending, Completed, or another status. `loadSectionData` in [AdminDashboard.jsx](client/src/pages/admin/AdminDashboard.jsx) passes the selected status to `listBookings` in [bookingApi.js](client/src/api/bookingApi.js). The [server controller](server/src/controllers/bookingController.js) validates the status before querying MongoDB. All clears the status filter.
- **How are admin totals guaranteed accurate?** They use MongoDB `countDocuments` and `aggregate` directly on the stored collections.

## FF-303 - Ratings and reviews

For the worker view, open [BookingCard.jsx](client/src/components/common/BookingCard.jsx). [listBookings](server/src/controllers/bookingController.js) scopes the list to the signed-in worker and reads numeric ratings for completed visits in one query. Test with a rated visit in the worker's Completed tab. The stars sit beneath the badge, and View Details shows the numeric score and comment through `getBooking`. [ReviewEntry](client/src/components/common/ReviewEntry.jsx) renders the saved review in [BookingDetails](client/src/pages/BookingDetails.jsx) and [WorkerProfile](client/src/pages/WorkerProfile.jsx), using the rating, comment and date from the API.

Open [BookingCard.jsx](client/src/components/common/BookingCard.jsx) first. The Rating & Review shortcut uses `canReview` from [listBookings](server/src/controllers/bookingController.js), which checks completed bookings on the signed-in customer's list against stored `Review` records. Demo by submitting a rating for a completed booking and returning to the dashboard. The shortcut disappears and the saved review is visible in Booking Details. The `createReview` controller still validates ownership, completed status and review input.

For private booking feedback, start in [BookingFeedbackForm.jsx](client/src/components/common/BookingFeedbackForm.jsx). `handleFeedbackSubmit` calls `sendBookingFeedback` in [bookingApi.js](client/src/api/bookingApi.js). [bookingRoutes.js](server/src/routes/bookingRoutes.js) requires a customer session. [createBookingFeedback](server/src/controllers/bookingFeedbackController.js) checks ownership, allows either complaint or suggestion, validates the message, and writes to [BookingFeedback](server/src/models/BookingFeedback.js). Its unique index allows one of each type per booking. [AdminDashboard](client/src/pages/admin/AdminDashboard.jsx) loads recent submissions through the admin-only feedback route.

**Private feedback demo.** Open a customer's booking details and send a complaint or suggestion. `handleFeedbackSubmit` displays “Feedback sent” after the server saves the message. In the admin Feedback tab, open the submission and linked booking.

- **Can the worker read a complaint?** The worker's booking response omits private feedback. Admins receive submissions through the admin-only API.
- **Does private feedback affect ratings?** Ratings use the public `Review` model. Private feedback is stored separately.

Open [ReviewForm.jsx](client/src/components/common/ReviewForm.jsx) and [reviewController.js](server/src/controllers/reviewController.js).

**Demo.** From a completed booking in the customer dashboard, select **Rating & review**. Choose a star with a click, tap or arrow keys, write a short review, and submit. `handleSubmit` calls `createReview` in [reviewApi.js](client/src/api/reviewApi.js). The booking detail displays the returned stars.

1. **Who can review:** Only the customer who booked a `completed` visit can submit `POST /api/bookings/:id/review`.
2. **Rules:** `createReview` derives `customerId` and `workerId` directly from the [Booking](server/src/models/Booking.js) record, requires an integer rating `1`–`5`, and enforces one review per booking via both a lookup and the unique `bookingId` index on [Review](server/src/models/Review.js) (mapped to `409 REVIEW_EXISTS`).
3. **Live averages:** `listWorkers` and `getWorker` in [workerController.js](server/src/controllers/workerController.js) compute ratings dynamically from `Review` records on every fetch.

- **Can a customer review someone else's completed visit?** No. `booking.customerId.equals(req.user._id)` returns HTTP `403`.
- **Can a customer leave two reviews for one visit?** No. The unique index on `Review.bookingId` blocks duplicates even on concurrent submits.

## FF-304 & FF-305 - 404 route and role-guarded routing

Open [App.jsx](client/src/App.jsx) and [NotFound.jsx](client/src/pages/NotFound.jsx). Every screen is wrapped in `AppShell` (shared Navbar + ThemeToggle + Footer), unknown URLs show a clean 404 page, and protected routes enforce role checks on both React and Express.

## UI-01 — Global Design System

Open [index.css](client/src/index.css) first. The imports load fonts locally. The dark palette lives on `:root` and `:root[data-theme="cream"]` overrides the colors that change. UI elements use variables such as `--canvas`, `--text`, `--accent-text` and `--cta-text`. Orange buttons use ink labels in both themes.

1. [index.html](client/index.html) selects the saved theme or system preference before CSS loads. [main.jsx](client/src/main.jsx) mounts `ThemeProvider` around `App`.
2. [Navbar](client/src/components/common/Navbar.jsx) renders [ThemeToggle](client/src/components/common/ThemeToggle.jsx). It calls `useTheme()` and invokes [toggleTheme()](client/src/context/ThemeContext.jsx) on activation. React updates its state, the root theme attribute changes, and the preference is saved to local storage when available.
3. [Home](client/src/pages/Home.jsx) renders [Hero](client/src/components/home/Hero.jsx). The hero uses Archivo at weight 700 and width 72%. Other headings use a wider 88% setting. The standard normal and italic files support weights 100–900 and widths 62–125%. Body text and inputs use DM Sans. [Logo](client/src/components/common/Logo.jsx) retains Space Grotesk.
4. CSS `clamp()` scales headings and spacing within limits while keeping the browser's root font size. Reduced motion sets motion durations and stagger delays to zero. Existing transitions are enabled only when motion is allowed. GSAP and Lenis are installed but no animation loop or smooth scrolling starts in UI-01.

**Permissions and data.** Guests and all account roles can switch themes. Only valid saved theme names are restored. This UI choice requires no API request or MongoDB write.

**Demo.** Open the homepage, focus the theme button and press Enter. Reload to show persistence. Inspect the hero's computed font weight and stretch, then narrow the viewport. Enable reduced motion in browser tools and inspect `--motion-hover`. Compare the [saved previews](UI_REDESIGN.md).

- **Why use a variable font?** A single face supports many weights and widths. We can condense the large heading without compressing form text.
- **How do the same components support two themes?** Each component uses the same CSS variable names. The root theme attribute determines their values.

## UI-02 — Navbar and Mobile Navigation

Open [Navbar.jsx](client/src/components/common/Navbar.jsx) first. [AppShell](client/src/components/common/AppShell.jsx) keeps the header and dock available while [App](client/src/App.jsx) changes the page. The separate authentication pages retain their own layouts.

1. `Navbar` calls [useAuth](client/src/context/AuthContext.jsx). The same shortcuts supply account links to the menu and dock. The signed-in user's role selects the dashboard. `ProtectedDashboard` checks the role in React and [requireAuth](server/src/middleware/authMiddleware.js) checks the database session on protected requests. Navigation grants no permissions.
2. `handleNavigation` closes the menu and resets ordinary navigation to the top. [Home](client/src/pages/Home.jsx) focuses and scrolls to section anchors. `handleEscape` closes the menu and restores button focus. `handleLogout` follows the existing H1 logout flow.
3. [index.css](client/src/index.css) draws the normalized SVG paths using stroke offsets. The reduced-motion setting removes the delay. Below 64rem the page scrolls above the dock, which hides while a form field has focus.

**Demo.** Hover or Tab through the desktop links. Switch themes and reload. At 390 px open the menu and follow How It Works from Services. After login, compare the dock links with the guest shortcuts.

- **Why use React Router links?** They keep real destinations and allow opening a link in another tab.
- **How can one animation work for different link widths?** Each SVG path declares a length of one. Changing the offset reveals the whole curve regardless of label length.
- **How does the main pill stay centered after login?** In [index.css](client/src/index.css), the navbar grid gives both outer columns equal space. The middle column fits the navigation text. Archivo uses 88% width, reduced to 85% on compact desktop screens.

## UI-03 — Hero Section and Marquee

Open [Hero.jsx](client/src/components/home/Hero.jsx) and [useSmoothScroll.js](client/src/hooks/useSmoothScroll.js) first. [Home.jsx](client/src/pages/Home.jsx) renders `Hero()` as the first section and calls `useSmoothScroll()` to enable Lenis smooth scrolling on desktop viewports.

1. **Floating header overlay:** `.app-shell:has(.hero-section) .site-header` in [index.css](client/src/index.css) switches the shared Navbar to `position: fixed` only on the homepage so the full-bleed photo sits edge-to-edge behind the floating pills without shifting inner pages.
2. **Hero composition:** [Hero](client/src/components/home/Hero.jsx) loads Lisa Fotios's local home-repair photograph through a `picture` element. Phones request the smaller portrait crop. [index.css](client/src/index.css) aligns the picture and uses the active theme's scrim to keep the centered Archivo headline readable. The **Book a Service** link opens `/services`.
3. **GSAP:** Inside `useEffect`, `gsap.context()` runs the subtle photo settle (`1.09 → 1`) and staggered line/CTA reveal. Calling `ctx.revert()` cleans up every animation on unmount.
4. **Lenis & Reduced Motion:** `useSmoothScroll` activates Lenis only on desktop (`>= 64rem`) when `prefers-reduced-motion` is not enabled, keeping native scrolling on mobile dock containers, forms, and dashboards. Under `prefers-reduced-motion: reduce`, GSAP animations are skipped and the marquee falls back to a static wrapped list.

**Demo.** Open the homepage in Dark and Cream modes, reload to observe the heading/image entrance, hover **Book a Service** to see the underline respond, and verify on mobile (`390 px`) that the hero fills the viewport cleanly above the dock.

- **Why use `gsap.context()` inside `useEffect`?** It scopes selectors to the hero element and reverts every tween and ScrollTrigger cleanly when React unmounts the component.
- **Why enable Lenis only on `Home` and desktop widths?** Forms and dashboards feel best with native scrolling, and mobile uses `.app-shell` as its scroll container above the fixed bottom dock.

## Footer photo band and auth backdrop

Open [Footer.jsx](client/src/components/common/Footer.jsx) and [AuthBackdrop.jsx](client/src/components/common/AuthBackdrop.jsx).

1. The footer keeps its live quick links and service links above a full-width [Faisalabad workshop](client/src/assets/images/aa-dil-faisalabad-2598290.jpg) photo band. It also adds a large `FIXFLOW` wordmark and a compact copyright row.
2. The auth backdrop repeats the `FIXFLOW` wordmark behind Login and Register. [index.css](client/src/index.css) now mixes its moving text with `var(--brand)` for the tomato/orange color in Dark and Warm Cream modes.

## UI-04 — Popular Services

Open [PopularServices.jsx](client/src/components/home/PopularServices.jsx) and [ServiceCard.jsx](client/src/components/home/ServiceCard.jsx) first. [Home.jsx](client/src/pages/Home.jsx) renders `PopularServices()` immediately below the hero.

1. **Live categories + local photos:** `loadServices()` calls `getCategories()` (`GET /api/categories`) through [categoryApi.js](client/src/api/categoryApi.js). `serviceMeta` defines the display order, local photograph, and frame color token (`orange`, `sky`, `butter`, `sage`, `pink`, `lavender`). Labels and availability still come from MongoDB.
2. **Accessible links:** Each `ServiceCard` wraps the entire framed photo in a React Router `<Link to="/services?category=<slug>">`. Decorative image, scrim, index pill, and arrow icon are marked `alt=""` / `aria-hidden="true"` so screen readers announce just the service name.
3. **Motion & theming:** A scoped `gsap.context()` runs a one-time `ScrollTrigger` stagger when the section scrolls into view (using `.app-shell` as scroller below `64rem`, skipped for `prefers-reduced-motion`). [index.css](client/src/index.css) uses existing palette tokens so Dark and Warm Cream modes share the same component with crisp ink borders in Cream.

**Demo.** Scroll to **Popular Services** in both Dark and Cream modes, hover cards to see the subtle tilt, photo zoom, and arrow shift, then click **Plumber** to confirm `/services?category=plumbing` opens with filtered results.

- **Why keep all six cards visible in a grid instead of hiding them inside a pinned scroll stack?** Every service stays one click away on both desktop and mobile, even when animations are turned off.
- **How does each card get a different frame color without duplicating CSS?** Each card sets a single `--frame-bg` CSS variable via `.service-tone-*`, which powers both the outer frame and the `01`–`06` badge.

## UI-05 — Featured Professionals

Open [FeaturedProfessionals.jsx](client/src/components/home/FeaturedProfessionals.jsx) and [WorkerCard.jsx](client/src/components/common/WorkerCard.jsx) first. `FeaturedProfessionals()` calls `getWorkers()` (`GET /api/workers`), keeps the top 3 approved/available workers, and renders each with the shared `<WorkerCard />` (also reused by `/services`).

1. **Reveal animation:** A scoped `gsap.context()` + `ScrollTrigger` fades and lifts the header and cards once on scroll (using `.app-shell` below `64rem`, skipped for `prefers-reduced-motion`).
2. **Design parity:** [index.css](client/src/index.css) styles the uppercase `Archivo Variable` heading, pill `VIEW ALL →` link, 2px borders (crisp ink in Cream mode), avatar ring, and pill `VIEW PROFILE ↗` action using CSS variables only.

**Demo.** Scroll to **Featured Professionals** in both themes, hover cards to see the lift and orange border accent, then click **View Profile** on any card to open `/workers/:id`.

- **Why keep `WorkerCard.jsx` shared between Home and `/services`?** One component keeps styling, ratings (`"New"` for unrated workers), and PKR formatting consistent everywhere.
- **How are ratings protected from fake values?** Real averages and review counts come from MongoDB `Review` records via the aggregation in `workerController.js`.

## UI-06 — How It Works

Open [HowItWorks.jsx](client/src/components/home/HowItWorks.jsx) first. It explains the three-step booking journey using an `<ol>` list and maps each step to a colored icon badge (`orange`, `sky`, `butter`) matching the approved FixFlow palette.

1. **Anchor support:** The section keeps `id="how-it-works"` and `tabIndex={-1}` so clicking **How It Works** in [Navbar.jsx](client/src/components/common/Navbar.jsx) focuses and scrolls cleanly below the floating header (`scroll-margin-top: var(--header-space)`).
2. **Motion:** A scoped `gsap.context()` + `ScrollTrigger` staggers the heading and step cards once when scrolled into view (skipped under `prefers-reduced-motion`). No API call or database access is needed.

**Demo.** Click **How It Works** in the navbar from any page, check both Dark and Warm Cream modes, and resize to mobile (`390 px`) to confirm the cards stack cleanly.

- **Why use `<ol>` instead of `<div>` for the steps?** An ordered list tells screen readers that the three steps follow a meaningful sequence.
- **How do the colored top bars and icon badges stay DRY?** Each step card sets one `--step-accent` variable via `.how-tone-*`, which styles the bar, icon box, and hover border together.

## UI-07 — Become a Professional

Open [BecomeProfessional.jsx](client/src/components/home/BecomeProfessional.jsx) first. It keeps the `#become-a-professional` anchor and reads the signed-in user from `useAuth()`.

1. **Role-aware action:** Guests see a pill link to `/register?role=worker`. Existing workers see **Go to Dashboard** (`/worker`). Signed-in customers and admins see a note explaining that working as a professional requires a separate account — their role is never changed silently.
2. **Design & motion:** Styled in [index.css](client/src/index.css) with a subtle `color-mix()` corner glow, uppercase `Archivo Variable` heading, pill button with hover arrow nudge, and a scoped `ScrollTrigger` reveal (skipped under `prefers-reduced-motion`).

**Demo.** Scroll to **Become a Professional** in both themes, click **Join as a Professional** as a guest, and confirm `/register?role=worker` preselects **Worker**.

- **Does the URL `?role=worker` give special permissions?** No — it only preselects the radio button. The server still creates new workers as `pending` until an admin approves them.
- **Why show a note instead of a button for signed-in customers?** So users understand they need a separate worker account instead of accidentally losing their customer account.

## UI-08 — Footer

The public `Footer()` in [Footer.jsx](client/src/components/common/Footer.jsx) renders the links and photo band in normal page flow. In [index.css](client/src/index.css), `footer-cover-lift` reveals the photo and `footer-letter-rise` gives each letter a staggered scroll range. The animations run when the browser supports scroll-driven CSS and the user allows motion. They require no API call.

Open [Footer.jsx](client/src/components/common/Footer.jsx) first. [AppShell.jsx](client/src/components/common/AppShell.jsx) renders it once below the React Router `<Outlet />`, so every shell page shares the same footer.

1. The footer reuses [Logo.jsx](client/src/components/common/Logo.jsx), the shared Dark/Warm Cream CSS variables, the quick links, and the six `/services?category=<slug>` service links.
2. The public Contact column links to WhatsApp and email in both development and production. There are no social profile links.
3. The copyright year is generated with `new Date().getFullYear()`, and responsive styles keep the navigation groups readable at desktop, tablet and mobile widths.

**Demo.** Scroll to the bottom in both themes, activate Quick Links and a service link, and resize to `390 px` and `360 px` to verify that all links remain visible and reachable without horizontal overflow.

- **Why keep Footer in AppShell instead of Home?** It appears consistently on every page that uses the shared application shell.
- **Why hide contact placeholders in production?** The placeholder text clearly labels unverified information and must not be mistaken for a real FixFlow contact.

## UI-09 — Login and Registration Pages

Open [Login.jsx](client/src/pages/auth/Login.jsx) and [Register.jsx](client/src/pages/auth/Register.jsx) first. Both remain standalone routes outside `AppShell` so guests get a focused sign-in and account-creation flow.

1. **Navigation & branding:** Both pages use `AuthBackLink()` above the card and `AuthPageHeader()` inside it. [AuthPageHeader.jsx](client/src/components/common/AuthPageHeader.jsx) provides both controls. The logo and theme switch sit above a divider. Both cards keep the intro visible and let the page scroll when there is less room.
2. **Design tokens:** All `.auth-*` rules in [index.css](client/src/index.css) use CSS variables only (`--canvas`, `--panel`, `--brand`, `--soft-accent`, `--ink`, `--focus`). Orange borders and glow adapt automatically across themes, and reduced motion disables hover transitions.
3. **Auth flow:** `handleLogin` calls `login()` in [AuthContext.jsx](client/src/context/AuthContext.jsx). `handleRegister` calls `registerAccount()` and opens Login on success. `?role=worker` preselects the **Worker** radio button, and switching or redirecting between the forms preserves query parameters.

**Demo.** Open `/login` and `/register?role=worker` in both Dark and Warm Cream modes, toggle password visibility, test the Customer/Worker selector cards, and verify that switching between Login and Register keeps `?role=worker` in the URL.

- **Does adding `<Logo />` or the Back link change how login or signup is validated?** No — form fields, HTML constraints, `authApi.js`, Express validation middleware, and MongoDB password hashing are completely unchanged.
- **Why scope the border/background of `.theme-toggle` to `.auth-panel .theme-toggle`?** So the toggle gets a framed button inside the auth cards without altering the already-approved `UI-02` navbar styling.

## UI-10 — Service Directory and Worker Profiles

Open [Services.jsx](client/src/pages/Services.jsx), [FilterBar.jsx](client/src/components/common/FilterBar.jsx), and [WorkerProfile.jsx](client/src/pages/WorkerProfile.jsx) first.

1. **Directory (`/services`):** Keeps URL-backed filter state (`useSearchParams`), live `GET /api/categories` and `GET /api/workers` calls, and loading/empty/error/retry states. Visual styling upgrades the heading (`FIND A PROFESSIONAL.`), 2px-bordered filter card, uppercase labels, pill **Reset** button, and result count badge while reusing the shared `<WorkerCard />` from `UI-05`.
2. **Profile (`/workers/:id`):** Shows the approved worker's avatar ring, uppercase condensed name, experience, location/working-day chips, fixed PKR visit fee snapshot box, booking action (links to `/book/:id` for customers or `/login?returnTo=...` for guests), About section, and Reviews list.
3. **Hero update:** Per owner feedback, the bottom horizontal marquee strip was removed from [Hero.jsx](client/src/components/home/Hero.jsx) and its unused CSS was cleaned from [index.css](client/src/index.css).

**Demo.** Open `/services` in both Dark and Warm Cream modes, filter by category or max fee, reload to verify filters persist, and click **View Profile** to inspect `/workers/:id`.

- **Why keep `WorkerCard` shared between the homepage and `/services`?** One component keeps rating badges, `"New"` state, PKR formatting, and dual-theme borders identical in both places.
- **Does redesigning `WorkerProfile.jsx` affect who can book a worker?** No — `WorkerProfile.jsx` only displays links based on `useAuth()`; Express still enforces `requireRole('customer')`, worker approval, and slot availability on `POST /api/bookings`.

## UI-11 — Booking Pages

**Focused booking flow.** From the worker profile, open [BookService.jsx](client/src/pages/customer/BookService.jsx). [AppShell](client/src/components/common/AppShell.jsx) uses the new-booking route to display the form and its back link in a focused layout. `handleSubmit()` validates the selected slot, calls the existing booking API and returns the customer to their dashboard after success. When a slot is taken, the form reloads the times and keeps the warning visible until the customer chooses a new slot.

- **Who can submit a booking?** Express checks that the user has an authenticated customer session. The React route keeps the same role guard.
- **Where does the back link go?** It uses the current worker ID to return to that worker's profile. Its outline, 44 px minimum target and keyboard focus help customers find the way back.

Open [BookService.jsx](client/src/pages/customer/BookService.jsx), [BookingDetails.jsx](client/src/pages/BookingDetails.jsx), and [SlotPicker.jsx](client/src/components/common/SlotPicker.jsx) first.

1. **Booking flow (`/book/:workerId`):** Styling upgrades the heading (`BOOK {worker.name}.`), visit fee pill, uppercase labels, pill hourly slot buttons, focus glow, and error banner while keeping all `SlotPicker` 14-day PKT fetching, `409 SLOT_TAKEN` slot refresh, and double-submit prevention untouched.
2. **Details & timeline (`/bookings/:id`):** Shows the `{category} Visit.` heading, role-scoped action pills, privacy-aware address/phone, review section, and dashed vertical status timeline backed by `booking.history`.
3. **Shared card & badge styles:** `.booking-card` and `.status-badge` in [index.css](client/src/index.css) now match the 2px-bordered editorial system across both Dark and Warm Cream modes (ready for the dashboards in `UI-12`–`UI-14`).

**Demo.** Sign in as a customer, open `/book/:workerId`, pick a date and hourly slot, submit a booking, and open `/bookings/:id` to inspect the status badge and dashed timeline in both themes.

- **Does changing `.slot-button` to a pill style change double-booking protection?** No — MongoDB's unique partial index on `(workerId, scheduledAt)` where `slotHeld: true` still guarantees one active booking per worker per hour.
- **Why keep `.booking-card` and `.status-badge` shared?** Every booking list on `/customer`, `/worker`, `/admin`, and `/bookings/:id` gets the exact same visual hierarchy automatically.

## Orange Ribbon Page Transition

Open [PageTransition.jsx](client/src/components/common/PageTransition.jsx) first. [App.jsx](client/src/App.jsx) mounts it once inside `<BrowserRouter>` so it works across every route automatically without modifying individual links.

1. `useLocation()` watches `pathname` changes only — hash jumps (`/#how-it-works`) and query filter updates (`/services?category=...`) stay instant.
2. `useLayoutEffect()` displays an opaque overlay before the destination can paint. GSAP eases and overlaps the ribbon and orange fill, reaching full coverage at 400 ms on the timeline. Desktop Login and Signup swaps animate within their shared layout.
3. Under `prefers-reduced-motion: reduce`, the overlay hides immediately and no animation runs.

**Demo.** Reload the homepage to see the opening orange ribbon sweep, then click **Services**, **Login**, and **Home** to watch the route transition.

- **Why use a solid overlay behind the ribbon?** The gaps in the ribbon would otherwise expose parts of the destination before the animation finishes.
- **Why watch `pathname` instead of the whole `location` object?** So typing in the `/services` filter bar or clicking `#how-it-works` never triggers an unnecessary screen wipe.

## UI-12 — Customer Dashboard

Open [CustomerDashboard.jsx](client/src/pages/customer/CustomerDashboard.jsx) first.

1. Uses shared `.dashboard-page`, `.stat-card`, and `.filter-tab` classes in [index.css](client/src/index.css) — the same CSS variable system that keeps `UI-13` (Worker) and `UI-14` (Admin) cohesive.
2. Each summary card sets `--stat-accent` via `.stat-tone-*` (`orange`, `butter`, `sky`, `sage`), displaying live MongoDB counts from `GET /api/dashboard`.
3. Status filter tabs trigger `GET /api/bookings?status=...`, and every `<BookingCard />` action refreshes both totals and the list.

- **Does changing the stat card colors change how counts are calculated?** No — totals still come from `getBookingSummary` MongoDB aggregation in `dashboardController.js`.
- **Why use CSS variables for `--stat-accent`?** One `.stat-card::before` rule renders all four top accent bars cleanly across both Dark and Warm Cream modes.

## UI-13 — Worker Dashboard

Open [WorkerDashboard.jsx](client/src/pages/worker/WorkerDashboard.jsx) first.

1. Reuses the shared `.dashboard-page`, `.stat-card`, `.filter-tab`, `.booking-card`, and `.status-badge` classes in [index.css](client/src/index.css) across Dark and Warm Cream modes.
2. Shows approval state (`pending`, `approved`, `rejected` with reason), availability toggle (`PATCH /api/worker/profile`), MongoDB-aggregated counts, and completed visit fee total (with full-width span on narrow screens).

- **Does hiding bookings by status tab change the summary totals?** No — counts and `completedFeesPKR` always come from `GET /api/dashboard` across all matching bookings.
- **Does toggling availability OFF cancel existing bookings?** No — it only prevents new requests while keeping existing visits intact.

## Auth photo panel and moving wordmark backdrop

Open [AuthLayout.jsx](client/src/components/common/AuthLayout.jsx). `AuthLayout` renders the current auth form in a React Router `Outlet` and keeps [AuthPhotoPanel](client/src/components/common/AuthPhotoPanel.jsx) mounted. From 992 px, [index.css](client/src/index.css) slides the two halves over 460 ms and moves the photo mask to keep the fade beside the form. The photo keeps its original direction, and the caption stays outside the mask. [AuthBackdrop](client/src/components/common/AuthBackdrop.jsx) provides the wordmark backdrop on narrower screens. The panel makes no API calls.

1. Two identical blocks of `FIXFLOW` rows drift smoothly upward via pure CSS `@keyframes auth-backdrop-drift` (`36s linear infinite`), alternating row offsets for a subtle editorial wallpaper effect.
2. The pattern uses the brand color token and pauses under `prefers-reduced-motion: reduce`. The desktop layout uses the same form controls and React submit handlers.

**Demo.** At 1440 px, open Login with the form on the right and choose Create an account. The photograph slides right and the signup form moves left. Use Log in to reverse the slide. At 390 px, both pages use the single-column form.

The `login-shell` rules in [index.css](client/src/index.css) fit the desktop Login frame to the viewport and tighten vertical spacing on short screens. Form controls retain their normal height. Extra messages can still expand the page.

- **Does the photo panel affect login or signup?** No. It presents the image while the existing forms handle validation and submission.
- **Why hide the photo panel on narrow screens?** To keep the form prominent and reduce vertical scrolling.

## UI-14 — Admin Dashboard

Open [AdminDashboard.jsx](client/src/pages/admin/AdminDashboard.jsx) first.

1. Reuses the shared `.dashboard-page`, `.stat-card`, `.filter-tab`, `.booking-card`, and `.status-badge` classes in [index.css](client/src/index.css) across both Dark and Warm Cream modes.
2. Uses `.admin-reject-form` for inline worker rejection reasons, with uppercase labels and orange focus rings matching the rest of FixFlow.
3. All three tabs (**Worker Applications**, **Bookings**, **Users**) keep their exact server-enforced admin API calls (`GET /api/admin/workers`, `PATCH /api/admin/workers/:id/approval`, `GET /api/admin/users`, `GET /api/bookings`).

- **Does updating the admin styling affect who can approve workers?** No — `requireAuth` and `requireRole('admin')` in `adminRoutes.js` enforce permissions on every request.
- **Why keep `.stat-highlight` full-width on narrow screens?** So the PKR earnings card stands out cleanly beneath the 2×2 count grid on mobile.

## Role-Aware Workspace Navigation

### Booking contact sharing

Open `server/src/controllers/bookingController.js` and trace `getBooking()`. After a customer confirms the worker's acceptance, the `accepted`, `in_progress`, and `completed` statuses allow the assigned customer and worker to receive the other party's stored phone. `BookingDetails.jsx` displays it as a labeled `tel:` link. Pending, rejected, declined, and cancelled bookings do not expose phone numbers. The server still checks booking ownership before returning details.

**Viva question:** Why are phone numbers not returned for every booking?  
**Answer:** Contact details are private and should only be shared after both sides have a confirmed visit; the server enforces this even if someone edits the frontend.

**Signup phone requirement:** `Register.jsx` collects a required `tel` field. `validateCredentials` checks it again on the server before `authController.register` stores it. This protects the rule even when a request bypasses the browser form. Existing accounts can add or update their phone from `Profile.jsx`.

Open [Navbar.jsx](client/src/components/common/Navbar.jsx) and [Footer.jsx](client/src/components/common/Footer.jsx).

1. When `user?.role` is `'admin'` or `'worker'` (`isStaff`), the Navbar replaces public marketing links with **Dashboard** (`/{role}`) and **Profile** (`/profile`), points the Logo to `/{role}`, and keeps **ThemeToggle** + **Logout**. The mobile dock matches.
2. [Footer.jsx](client/src/components/common/Footer.jsx) reads the current role through `useAuth()`. Staff see a compact workspace description, their dashboard link, Account Profile and copyright. Guests and customers see the public links and photograph. [index.css](client/src/index.css) uses theme tokens for the workspace gradient and layers a soft cream fade behind the public wordmark for contrast.
3. This is strictly a UX improvement — Express still enforces all permissions server-side.

**Footer demo.** Scroll to the bottom of the worker dashboard, then repeat on the admin dashboard. Use Tab and Enter on Account Profile and the dashboard link. Switch themes and check how the footer reads. Visit the homepage as a guest to see the public photo band.

**Shared hero and footer photo.** [Hero](client/src/components/home/Hero.jsx) and [Footer](client/src/components/common/Footer.jsx) import the same local interior photo. The hero prioritizes loading because it starts at the top of the page. The footer loads the image lazily. CSS crops the same image separately for each section. See [photo credits](README.md).

### Required worker profile photo

Open [Profile.jsx](client/src/pages/Profile.jsx) and follow `handlePhotoUpload()` → `uploadWorkerPhoto()` in [workerApi.js](client/src/api/workerApi.js) → `PUT /api/worker/profile/photo` → `uploadWorkerPhoto()` in [workerPhotoController.js](server/src/controllers/workerPhotoController.js). Express authenticates the worker and limits the request to 5 MB. Sharp decodes the image, rejects unsupported or oversized images, removes metadata and creates a JPEG no larger than 512 px on either side. MongoDB stores the JPEG and its update time in [WorkerProfile](server/src/models/WorkerProfile.js).

**Demo.** On a worker profile without a photo, try saving work details. Upload a clear JPG, PNG or WebP, then save again. An administrator can preview the portrait while reviewing the application. After approval, customers can see it on public worker cards and profiles when the worker is visible.

- **Can a worker change someone else's photo?** The upload uses the current authenticated worker ID. The browser supplies only the file.
- **Can a pending worker photo be viewed publicly?** The public photo endpoint requires an approved, available worker with an active category. The owner and admin use their own protected endpoints.

### Required work details

When tracing a public worker link, open [WorkerCard.jsx](client/src/components/common/WorkerCard.jsx) and then [AppShell.jsx](client/src/components/common/AppShell.jsx). The link changes the route. AppShell resets the window and the mobile scroll container before painting a new forward page. Homepage section anchors keep their own scrolling behavior.

Open [Profile.jsx](client/src/pages/Profile.jsx) and follow `handleWorkerSave()` and `getMissingWorkerFields()`. The form lists any missing photo, service category, city, area, visit fee or working day and moves focus to the first missing control. Once complete, `updateWorkerProfile()` in [workerApi.js](client/src/api/workerApi.js) sends the validated form. [workerController.js](server/src/controllers/workerController.js) checks the resulting profile before writing. The worker save and [admin approval](server/src/controllers/adminController.js) use `missingWorkerProfileFields()` from [WorkerProfile.js](server/src/models/WorkerProfile.js).

**Demo.** Clear a required field or deselect all working days and try to save. Complete the remaining controls and save again. For a rejected worker, the resubmit button runs the same checks.

- **Why validate on the server too?** Only the server can prevent incomplete data from being written through a direct API request.
- **Can a worker set a zero visit fee?** Yes. An explicitly entered PKR 0 is valid. A blank fee is missing.

- **How does the footer pick the dashboard link?** `Footer` reads the authenticated user's role from `useAuth()` and renders the worker or admin route.
- **Does hiding public links grant any workspace permissions?** Express checks the authenticated role separately for every protected request.

## UI-15 — Account Profile & 404 Consistency

Open [Profile.jsx](client/src/pages/Profile.jsx) and [NotFound.jsx](client/src/pages/NotFound.jsx).

1. `Profile.jsx` reuses `.services-title`, `<StatusBadge />`, `.auth-error`, `.slot-button`, and `.profile-button-row` so personal details and worker scheduling match the rest of FixFlow in both themes.
2. `NotFound.jsx` reads `useAuth()` to send `admin` and `worker` accounts back to their own dashboard (`/{role}`) and guests/customers back to `/`.
3. Every hand-written screen across the entire app now shares the same dual-theme CSS variables, `Archivo Variable` display headings, `DM Sans Variable` body typography, 2px borders, and `prefers-reduced-motion` support.

## Email verification and password reset

`accountEmail.js` builds both the branded HTML and plain-text versions from the same action link and sends them in one Resend request.

Open `server/src/routes/authRoutes.js`, then trace `accountEmail.js` to Resend's API. Registration enables verification only when the three mail environment variables are present; `EmailVerification.jsx` consumes the expiring link with the original signup password. `PasswordReset.jsx` requests a generic reset response and sets a new password once, while the server increments `sessionVersion` to invalidate previous sessions. Demo only after setting local mail variables; never display API keys or tokens.
