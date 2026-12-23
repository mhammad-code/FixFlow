# FixFlow progress

## FF-101 — Verified and complete, 23 December 2026

The [roadmap](PROJECT_ROADMAP.md) records FF-101 as complete. Database checks resumed after installation.

- Audit found planning files and no application. Preserved the roadmap, local prompt and screenshot. Updated .gitignore for the actual screenshot filename.
- Root changes include package.json, package-lock.json, README.md, PROGRESS.md and VIVA_GUIDE.md.
- Client changes include package.json, vite.config.js, index.html, src/main.jsx, src/App.jsx and src/index.css.
- Server changes include package.json, .env.example, ignored local .env, src/server.js, src/app.js and src/config/db.js.
- Verified npm installation and direct dependencies on Node 24.21.0 and npm 11.19.0. Registry access required a retry outside the network sandbox.
- Verified npm run dev started both apps with SKIP_DB=true. Headless Edge rendered the FixFlow heading. Direct health returned 503 DATABASE_NOT_READY. Vite initially returned 502 due to sandbox EACCES. With local network access the same Vite config forwarded the expected 503 on port 5173. Stopped both servers.
- Set SKIP_DB=false in the ignored server/.env. MongoDB was running. Mongoose connected to mongodb://127.0.0.1:27017/fixflow with readyState 1. Ping returned { ok: 1 }.
- Restarted both apps with npm run dev. The React entry page returned HTTP 200. GET /api/health returned HTTP 200 with server running and database ready on Express (5000) and through Vite (5173). Stopped both development servers. No FF-101 checks remain. Full testing is scheduled for FF-401 through FF-405.

## FF-102 - Verified and complete, 23 December 2026

- Added server/src/models/{User,Category,WorkerProfile,Booking,Review}.js and server/src/scripts/seed.js. Updated server/src/config/db.js to wait for indexes.
- Updated root and server package.json, package-lock.json, server/.env.example and ignored server/.env for bcrypt, the seed command and local demo settings. Updated README.md, PROJECT_ROADMAP.md, PROGRESS.md and VIVA_GUIDE.md.
- Both databases started empty. Ran npm run seed twice against fixflow_demo. All documents matched across runs, including timestamps and hashes. Verified 1 admin, 2 customers, 6 approved workers covering all services, 1 pending worker, 1 past-start accepted plumbing visit and no reviews. Checked bcrypt comparisons, links, fee snapshot and stored indexes including the partial unique slot index.
- The normal fixflow database remained empty. Both health URLs reported ready. No records were deleted or reset. No pre-existing unrelated records were available for comparison.
- Formal permission, integration and concurrent booking tests remain scheduled for the final phase.

## FF-103 - Verified and complete, 23 December 2026

- Owner approved registration, then login, then the shared dashboard account section. [Registration desktop](docs/screenshots/register-1440.png), [mobile](docs/screenshots/register-390.png), [login desktop](docs/screenshots/login-1440.png), [mobile](docs/screenshots/login-390.png), [dashboard desktop](docs/screenshots/dashboard-1440.png) and [mobile](docs/screenshots/dashboard-390.png). No missing photo assets.
- Client changes cover App.jsx, index.css, pages/auth/{Register,Login}.jsx, context/AuthContext.jsx, api/{http,authApi,dashboardApi}.js and vite.config.js. Server changes cover app.js, server.js, auth and dashboard routes and controllers, plus auth, role, validation and error middleware.
- Updated workspace manifests, lockfile, ignored server/.env with a private random signing secret, README, roadmap and both tracking guides.
- Local API smoke check left two fictional accounts in fixflow_test. Customer and worker signup returned 201. Worker was pending and unavailable. Admin signup returned 400. Checked HTTP-only cookies, safe response fields, session restoration, logout and unauthenticated session response.
- In Edge against fixflow_demo all three roles reached their dashboards and logged out. Worker refresh succeeded. A customer request for the admin dashboard returned 403. Verified npm run dev:demo and a customer login alongside the normal app after both listeners were ready. Stopped temporary demo processes. No normal accounts were created.
- Dashboard detail and worker profile content remain later work. Verify the selected-worker return when profile pages exist. Full session, role, ownership, responsive and production checks stay in FF-401 through FF-405.

## FF-104 H1 - Approved

- H1 only. Owner delegated the choice between concepts 2 and 3. Selected [Option 2](docs/screenshots/h1-logo-concepts.png) for its readable small FF roofline. Added Logo.jsx and assets/images/fixflow.svg, reused by the navbar and client/index.html favicon. Owner approved the navbar and logo. The reference guides proportions and styling throughout the project. Use original FixFlow marketplace content and verified non-AI photos only. H1 needs no photos.
- Added client/src/components/common/{AppShell,Navbar}.jsx and client/src/pages/Home.jsx. Updated client/src/App.jsx and index.css, client/package.json and package-lock.json for shared routes, design tokens and locally bundled Space Grotesk. Updated PROGRESS.md and VIVA_GUIDE.md.
- Demo checks in Edge showed no horizontal page overflow at 360, 768, 1024 and 1440 px in the sampled states. Verified guest link targets, Enter, Tab, Escape, focus return and menu close on hash navigation. Signed in through Login as a demo customer, checked dashboard and profile URLs, and used navbar Logout to restore guest actions.
- [Desktop guest](docs/screenshots/h1-desktop.png), [signed in](docs/screenshots/h1-signed-in.png), [mobile closed](docs/screenshots/h1-mobile.png), [mobile open](docs/screenshots/h1-mobile-open.png).
- Services and Profile have bracketed placeholders. The H5 and H6 hash targets await those sections. End-to-end navigation and full responsive checks remain pending. FF-104 stays open.

## FF-104 H2 - First revision

- H1 remains approved. Updated [Hero.jsx](client/src/components/home/Hero.jsx), [index.css](client/src/index.css), client/package.json, package-lock.json, README.md, PROGRESS.md and VIVA_GUIDE.md. Added two local WebP sizes from the owner's Ryno Marais JPEG. Preserved the original file, stepped mask, navigation layout and Space Grotesk logo. No filters or generative edits.
- Added local Outfit and DM Sans via Fontsource. Edge confirmed Outfit 600 for headings, DM Sans 400 for copy and inputs, 500 for navigation and labels, and 600 for actions. Registration styles were sampled. Backend and authentication code stayed unchanged.
- [1920](docs/screenshots/h2-hero-1920.png), [1440](docs/screenshots/h2-hero-1440.png), [1024](docs/screenshots/h2-hero-1024.png), [768](docs/screenshots/h2-hero-768.png), [390](docs/screenshots/h2-hero-390.png) and [360](docs/screenshots/h2-hero-360.png) px checks showed the local photo, two heading lines, no horizontal overflow and no text overlap. Verified 984 and 1968 px image selection at standard and double pixel density. Book a Service reached /services, still a placeholder.
- The only browser console error was the expected guest GET /api/auth/me 401. No JavaScript exceptions. HQA remains scheduled for release. FF-104 stays open. Await H2 approval before H3.

## FF-104 H2 - Editorial revision, awaiting photo choice and approval

- Updated client/src/components/home/Hero.jsx, client/src/index.css, client/package.json, package-lock.json and both guides. Installed local Instrument Sans 500 for the hero with italic orange emphasis. Shortened the hero and smoothed the mask. H1, DM Sans, the current uploaded image and CTA remain in place.
- Refreshed all six H2 screenshots linked above. Confirmed two lines, no horizontal overflow or image overlap, both Instrument Sans styles and /services navigation. The existing guest 401 was the only console error.
- [Photo comparison](docs/screenshots/h2-photo-options.png) for review only. [Pexels License](https://www.pexels.com/license/). Sources by [Anete Lusina](https://www.pexels.com/photo/man-screwing-light-bulb-into-lamp-4792521/), [Audy of Course](https://www.pexels.com/photo/a-female-electrician-standing-on-a-ladder-and-holding-cables-20500461/) and [Mikael Blomkvist](https://www.pexels.com/photo/man-in-black-t-shirt-holding-a-wire-8961695/).
- FF-104 stays open. Await selection before replacing the image and explicit H2 approval before H3.

## FF-104 H2 - Pakistani workshop revision, waiting for visual approval

- [Hero.jsx](client/src/components/home/Hero.jsx) uses the [Faisalabad workshop](client/src/assets/images/aa-dil-faisalabad-2598290.jpg) photo by Aa Dil. [README](README.md) records the source and license. [Viva guide](VIVA_GUIDE.md) explains the framing. The previous assets remain available.
- [CSS](client/src/index.css) frames the technicians separately on mobile. Replaced Instrument Sans with local Plus Jakarta Sans 500 in client/package.json and package-lock.json. The navbar and logo are unchanged.
- Edge loaded the local photo and both heading styles. The six linked screenshots above were refreshed. At 1920, 1440, 1024, 768, 390 and 360 px the heading stayed on two lines without image overlap or horizontal overflow. Book a Service opened /services. Only the expected guest session 401 appeared.
- Full testing remains pending. FF-104 is open and H3 has not started.

## FF-104 H3 - Popular Services awaiting visual approval

- H2 approved by the owner. H1 and H2 remain unchanged. FF-104 stays open. H4 has not started.
- Added PopularServices.jsx, ServiceCard.jsx, categoryApi.js, categoryRoutes.js and categoryController.js. Updated Home.jsx, index.css, server/src/app.js and both guides. No new dependencies or seed changes.
- GET /api/categories returned six active records in fixflow_demo. Enter opened each expected category URL. The directory remains a placeholder, so worker filtering is pending.
- Reviewed [desktop](docs/screenshots/h3-services-1440.png), [tablet](docs/screenshots/h3-services-768.png) and [mobile](docs/screenshots/h3-services-390.png). Edge showed 6, 3 and 2 columns respectively. Also checked 360px. No horizontal overflow or clipped labels.
- Confirmed the focus outline, orange border, 2px lift over 200ms and reduced-motion override. Simulated slow, empty and failed responses in the browser. Only the existing guest session request logged an error. No missing H3 assets. Full QA remains pending.

### H3 photo revision awaiting approval

- Replaced Lucide icons with six matching local JPEGs from images.zip in PopularServices.jsx and ServiceCard.jsx. Updated index.css, README and the viva guide. No database, navbar or hero changes.
- Refreshed the H3 previews above. All six images loaded. Checked 1440, 768, 390 and 360px layouts, keyboard links, focus, hover and reduced motion. The directory still shows a placeholder.
- Painter has a visible Vecteezy watermark. Photo rights and provenance remain pending. FF-104 stays open. H4 has not started.

### H3 typography and hover refinement

- Updated ServiceCard.jsx and index.css. The heading uses Plus Jakarta Sans 500 and labels use DM Sans 500. CSS slightly dims AC Repair, Painter and Cleaning. All six source file hashes matched before and after.
- Refreshed the H3 screenshots. Checked 1440, 768, 390 and 360px layouts, keyboard navigation to all six URLs, visible focus, the orange border, 1.04x zoom and 2px lift over 250ms. Reduced motion disabled both transforms. Only the known guest session error appeared.
- H3 awaits visual approval. FF-104 stays open. H4 is pending.

## FF-104 H4 - Featured Professionals awaiting visual approval

- Owner approved H3. Added FeaturedProfessionals.jsx, WorkerCard.jsx, workerApi.js, workerRoutes.js and workerController.js. Updated Home.jsx, App.jsx, index.css, server/src/app.js and both guides. No changes to the earlier sections, models, seeds or dependencies.
- Checked GET /api/workers against fixflow_demo. Three distinct workers were approved and available. Public fields, fees and zero review counts matched. No image keys were present. Cards show initials and New. No portraits or reviews were added.
- [Desktop](docs/screenshots/h4-homepage-1440.png), [tablet](docs/screenshots/h4-homepage-768.png) and [mobile](docs/screenshots/h4-homepage-390.png) previews show 3, 2 and 1 columns. Also checked 1024px and 360px. No horizontal overflow. Keyboard activation reached all three profile URLs and /services. Simulated delayed, empty and failed requests in Edge. Only the existing guest session request logged an error.
- Profile and directory routes are placeholders. Rated sorting, the star display with real reviews, portraits and full QA remain unverified. FF-104 stays open. H5 awaits explicit H4 approval.

## FF-104 H5 - How It Works awaiting visual approval

- Owner approved H4. Added [HowItWorks.jsx](client/src/components/home/HowItWorks.jsx) after H4 in [Home.jsx](client/src/pages/Home.jsx), scoped the timeline in [index.css](client/src/index.css) and updated both guides. No changes to the navbar, earlier sections or backend.
- Checked [desktop](docs/screenshots/h5-steps-1440.png), [tablet](docs/screenshots/h5-steps-768.png), [mobile](docs/screenshots/h5-steps-390.png) and 360px layouts in Edge. Three columns at 768px and above, a vertical timeline on phones and no horizontal overflow. All icons loaded.
- Full homepage previews at [1440](docs/screenshots/h5-homepage-1440.png), [768](docs/screenshots/h5-homepage-768.png) and [390](docs/screenshots/h5-homepage-390.png). Keyboard activation reached the focused section from home and /services, including reduced motion on mobile. Only the existing guest session request logged errors.
- Full QA remains pending. FF-104 stays open. H6 has not started.

### FF-104 H4 refinement awaiting review

- Renamed fictional fixtures Demo Ali to Ali Raza, Demo Bilal to Bilal Ahmed and Demo Hasan to Hassan Khan in fixflow_demo only. Ran [seed.js](server/src/scripts/seed.js) twice. In-memory comparisons confirmed only these names and their updatedAt timestamps changed. No duplicates or changes to IDs, credentials, worker profiles, categories, reviews, bookings or history. No normal database writes.
- Updated [listWorkers](server/src/controllers/workerController.js) for safe portrait keys and demo-only alphabetical ties ignoring the Demo prefix. [WorkerCard](client/src/components/common/WorkerCard.jsx) and [styles](client/src/index.css) now show tinted initials, a map pin, medium names, a New badge, emphasized fees and 200ms hover transitions.
- Checked [desktop](docs/screenshots/h4-profiles-1440.png), [tablet](docs/screenshots/h4-profiles-768.png), [mobile](docs/screenshots/h4-profiles-390.png), 1024px and 360px. Verified initials, fees, hover and all four links. No verified portraits or reviewed workers available to preview. Only the existing guest session request logged an error.
- H1, H2, H3 and H5 remain unchanged. H5 review is still pending. FF-104 remains open and H6 has not started.

## FF-104 H6 - Become a Professional awaiting visual approval

- Owner approved the refined H4 and H5. Added [BecomeProfessional.jsx](client/src/components/home/BecomeProfessional.jsx) and scoped [banner styles](client/src/index.css). Moved anchor handling from [HowItWorks.jsx](client/src/components/home/HowItWorks.jsx) into [Home.jsx](client/src/pages/Home.jsx) for both sections. Earlier layouts are unchanged. No backend or registration changes.
- Verified [desktop](docs/screenshots/h6-banner-1440.png), [tablet](docs/screenshots/h6-banner-768.png), [mobile](docs/screenshots/h6-banner-390.png) and 360px layouts, full-width phone action and no horizontal overflow. Full previews at [1440](docs/screenshots/h6-homepage-1440.png), [768](docs/screenshots/h6-homepage-768.png) and [390](docs/screenshots/h6-homepage-390.png).
- Checked H6 navigation from home and /services, reduced motion and H5 focus. Guests reached /register?role=worker with Worker selected. Initial scripted login requests returned 502. Retested through the demo login form successfully for all three roles. Worker reached /worker. Customer and admin saw separate-account guidance. Session roles stayed unchanged. No account was created.
- No missing banner assets. Full QA pending. FF-104 remains open. H7 has not started.

### Temporary cream comparison for H1 through H5

- Added a [standalone preview](client/cream-preview.html) for the [local demo](http://127.0.0.1:5174/cream-preview.html). No change to the default theme, React components, photography or backend. H6 and H7 are outside this comparison.
- Compare [cream desktop](docs/screenshots/preview-cream-1440.png), [tablet](docs/screenshots/preview-cream-768.png) and [mobile](docs/screenshots/preview-cream-390.png) with [dark desktop](docs/screenshots/preview-dark-1440.png), [tablet](docs/screenshots/preview-dark-768.png) and [mobile](docs/screenshots/preview-dark-390.png).
- Compared navbar, hero, photo frame, service cards, worker cards and timeline bounds at 1440, 768, 390 and 360px. Checked the mobile menu, How It Works and booking link. Permanent adoption awaits owner approval.

## Dual Theme (Dark and Warm Cream) - Implemented and documented

- Added pre-paint theme detection in [index.html](client/index.html) (`localStorage` key `fixflow-theme`, falling back to `prefers-color-scheme: dark`). Added [ThemeContext.jsx](client/src/context/ThemeContext.jsx) (mounted in [main.jsx](client/src/main.jsx)) and [ThemeToggle.jsx](client/src/components/common/ThemeToggle.jsx).
- Defined Dark tokens in `:root` and Warm Cream overrides in `:root[data-theme="cream"]` in [index.css](client/src/index.css) with 220ms color transitions gated by `prefers-reduced-motion`. All interactive surfaces use CSS variables with no hardcoded colors outside the token blocks.
- Placed `ThemeToggle` in [Navbar.jsx](client/src/components/common/Navbar.jsx), [Login.jsx](client/src/pages/auth/Login.jsx) and [Register.jsx](client/src/pages/auth/Register.jsx). Removed a redundant `ThemeToggle` from `DashboardAccount` in [App.jsx](client/src/App.jsx) because dashboards render inside `AppShell` beneath the shared `Navbar`.
- Checked WCAG AA contrast ratios for key text/surface pairs in both themes: all tested pairs are >= 4.5:1 (`#20201e` on `#ea580c` = 4.58:1; `#fff` on `#c2410c` = 5.18:1; `#101010` on `#ff6b00` = 6.66:1; `#c2410c` on `#f8f5ef` = 4.76:1; `#64615c` on `#f8f5ef` = 5.67:1; `#986300` on `#fff` = 5.10:1; `#b8b8bf` on `#1d1d1f` = 8.53:1; `#ff6b00` on `#0d0d0d` = 6.81:1).
- Existing previews: [cream desktop](docs/screenshots/theme-cream-1440.png), [cream tablet](docs/screenshots/theme-cream-768.png), [cream mobile](docs/screenshots/theme-cream-390.png), [dark desktop](docs/screenshots/theme-dark-1440.png), [dark tablet](docs/screenshots/theme-dark-768.png), [dark mobile](docs/screenshots/theme-dark-390.png), [cream register](docs/screenshots/theme-cream-register.png), [dark login](docs/screenshots/theme-dark-login.png) and [signed-in navbar](docs/screenshots/theme-worker-nav.png).
- Verified `npm run build` succeeds after removing the redundant dashboard toggle. Full responsive/accessibility QA stays in FF-401 through FF-405. FF-104 remains open pending H6 sign-off and H7 Footer.

## FF-104 H7 - Footer awaiting visual approval

- Owner approved the dual theme and H6. Added [Footer.jsx](client/src/components/common/Footer.jsx), wired it below `<Outlet />` in [AppShell.jsx](client/src/components/common/AppShell.jsx) and added theme-aware responsive styles in [index.css](client/src/index.css). Updated PROGRESS.md and VIVA_GUIDE.md.
- Includes reusable `Logo`, tagline, quick links (`/`, `/services`, `/#how-it-works`, `/#become-a-professional`), the six service links using matching category slugs, plain dev-only placeholders (`[contact email]`, `[phone number]`, `[social links]`) hidden in production builds, and a dynamic copyright year.
- Uses existing CSS variables only (`--canvas`, `--divider`, `--text`, `--muted`, `--accent-text`) so it adapts automatically to both Dark and Warm Cream themes.
- Tightened footer spacing in [index.css](client/src/index.css): compact vertical padding, tighter link rows, balanced `auto` desktop columns, and a 2-column grid for Services so all link columns align neatly in height.
- Verified `npm run build` passes cleanly in production mode. Visual desktop/mobile preview in both themes and final approval remain pending before closing FF-104.

## FF-104 - Complete, 23 December 2026

- Owner approved the refined H7 Footer. All seven homepage sections (H1–H7) and the Dark / Warm Cream dual theme are approved. Marked FF-104 complete in [PROJECT_ROADMAP.md](PROJECT_ROADMAP.md). Full responsive/link QA remains scheduled for FF-401 through FF-405.

## FF-105 - Implemented, awaiting verification

- Backend: Extended [workerController.js](server/src/controllers/workerController.js) and [workerRoutes.js](server/src/routes/workerRoutes.js) with `GET /api/workers/:id` (`getWorker`) and `GET /api/workers/:id/slots?date=YYYY-MM-DD` (`getSlots`). Added [bookingController.js](server/src/controllers/bookingController.js) and [bookingRoutes.js](server/src/routes/bookingRoutes.js) for `POST /api/bookings` (`createBooking`) and `GET /api/bookings` (`listBookings`). Mounted `/api/bookings` in [app.js](server/src/app.js) and mapped duplicate slot errors (`11000`) to `409 SLOT_TAKEN` in [errorMiddleware.js](server/src/middleware/errorMiddleware.js).
- Frontend: Updated [workerApi.js](client/src/api/workerApi.js) and added [bookingApi.js](client/src/api/bookingApi.js), [SlotPicker.jsx](client/src/components/common/SlotPicker.jsx), [WorkerProfile.jsx](client/src/pages/WorkerProfile.jsx) and [BookService.jsx](client/src/pages/customer/BookService.jsx). Wired `/workers/:id`, `/book/:workerId` and customer booking list on `/customer` in [App.jsx](client/src/App.jsx). Added dual-theme styles in [index.css](client/src/index.css).
- Checks pending: Owner walkthrough submitting one pending visit from an approved worker profile and refreshing `/customer` to confirm persistence against `fixflow_demo`. Full collision/permission matrix stays in FF-401.

## FF-105 - Approved by owner, 23 December 2026

- Marked FF-105 complete in [PROJECT_ROADMAP.md](PROJECT_ROADMAP.md). Full concurrency/permission testing remains scheduled for FF-401.

## FF-201 - Implemented, awaiting verification

- Backend: Extended `listWorkers` in [workerController.js](server/src/controllers/workerController.js) to support `q`, `category`, `city`, `area`, `minRating`, `maxFee`, `sort` (`rating`, `fee_asc`, `fee_desc`), `page`, and `limit` with escaped regex matching and `$facet` pagination metadata (`meta`).
- Frontend: Updated [workerApi.js](client/src/api/workerApi.js) (`getWorkers(params, signal)`). Added reusable [FilterBar.jsx](client/src/components/common/FilterBar.jsx) and [Services.jsx](client/src/pages/Services.jsx) backed by URL query parameters (`useSearchParams`), loading/empty/error/retry states and existing `WorkerCard`. Wired `/services` in [App.jsx](client/src/App.jsx) and added dual-theme styles in [index.css](client/src/index.css).
- Checks pending: Owner walkthrough combining city, service and fee filters, sorting, refreshing the page and resetting filters.

## FF-201 - Marked complete, 23 December 2026

- Fixed search icon padding override and expanded search column on tablet/desktop in [FilterBar.jsx](client/src/components/common/FilterBar.jsx) and [index.css](client/src/index.css).
- Committed and pushed through `a67467e` on GitHub (`main`). Marked FF-201 complete in [PROJECT_ROADMAP.md](PROJECT_ROADMAP.md).

## FF-202 - Implemented, awaiting verification

- Backend: Added [userController.js](server/src/controllers/userController.js) and [userRoutes.js](server/src/routes/userRoutes.js) for `PATCH /api/users/me`. Extended [workerController.js](server/src/controllers/workerController.js) with `getOwnWorkerProfile` (`GET /api/worker/profile`) and `updateWorkerProfile` (`PATCH /api/worker/profile`), mounted with `requireAuth` and `requireRole('worker')` in [app.js](server/src/app.js). Changing `available` or `availableWeekdays` never deletes existing bookings; rejected workers can explicitly pass `resubmit: true`.
- Frontend: Added [userApi.js](client/src/api/userApi.js) (`getMyProfile`, `updateMyProfile`), extended [workerApi.js](client/src/api/workerApi.js), created [Profile.jsx](client/src/pages/Profile.jsx), wired `/profile` in [App.jsx](client/src/App.jsx) and added dual-theme form/schedule styles in [index.css](client/src/index.css).
- Checks pending: Owner walkthrough updating a worker's working days and availability toggle, then checking the slot picker and confirming existing bookings stay intact.

## FF-202 - Approved by owner, 23 December 2026

- Owner verified `/profile` demo login and schedule controls work. Marked FF-202 complete in [PROJECT_ROADMAP.md](PROJECT_ROADMAP.md).

## FF-203 - Verified and complete, 23 December 2026

- Hardened [errorMiddleware.js](server/src/middleware/errorMiddleware.js) to handle `11000` duplicate errors across `keyPattern`, `keyValue` and index message fallback, returning `409 SLOT_TAKEN`.
- Added self-booking guard in [bookingController.js](server/src/controllers/bookingController.js) and double-submit guard (`if (busy) return`) in [BookService.jsx](client/src/pages/customer/BookService.jsx).
- Verified against isolated `fixflow_test` with `Promise.allSettled`: two simultaneous `Booking.create()` calls for the same worker and future hour produced **1 fulfilled, 1 rejected (`11000`)**. `handleError` mapped the error to HTTP `409 SLOT_TAKEN`. Releasing the slot (`slotHeld: false`) allowed rebooking the same hour cleanly. Removed temporary test docs afterward. `fixflow` and `fixflow_demo` were untouched.

## FF-204 - Implemented, awaiting verification

- Backend: Extended [bookingController.js](server/src/controllers/bookingController.js) and [bookingRoutes.js](server/src/routes/bookingRoutes.js) with `GET /api/bookings/:id` (`getBooking`) and `PATCH /api/bookings/:id/status` (`updateBookingStatus`), plus optional `?status=` filtering on `listBookings`. Enforced the full Section 7 state machine using atomic `Booking.findOneAndUpdate` matching actor, status, and scheduled time rules; `reject` and `cancel` release `slotHeld: false` in the same update. Exact address and customer phone are hidden from workers until accepted.
- Frontend: Extended [bookingApi.js](client/src/api/bookingApi.js). Added reusable [StatusBadge.jsx](client/src/components/common/StatusBadge.jsx), [BookingCard.jsx](client/src/components/common/BookingCard.jsx), and [BookingDetails.jsx](client/src/pages/BookingDetails.jsx). Wired `/bookings/:id` and interactive booking lists on both `/customer` and `/worker` in [App.jsx](client/src/App.jsx). Added dual-theme styles in [index.css](client/src/index.css).
- Checks pending: Owner walkthrough accepting, rejecting, starting/completing (using the seeded past-start accepted visit), cancelling, and refreshing both dashboards + `/bookings/:id`.

## FF-204 - Approved by owner, 23 December 2026

- Owner verified booking transitions, cancellation, history and timeline work. Marked FF-204 complete in [PROJECT_ROADMAP.md](PROJECT_ROADMAP.md).

## FF-205 - Implemented, awaiting verification

- Backend: Extended `getDashboard` in [dashboardController.js](server/src/controllers/dashboardController.js) with `getBookingSummary` MongoDB aggregation returning status counts (`total`, `pending`, `accepted`, `in_progress`, `completed`, `rejected`, `cancelled`) for customers and workers, plus `completedFeesPKR` (sum of `feePKR` snapshots for `completed` visits) and `available` / `rejectionReason` for workers.
- Frontend: Added [CustomerDashboard.jsx](client/src/pages/customer/CustomerDashboard.jsx) and [WorkerDashboard.jsx](client/src/pages/worker/WorkerDashboard.jsx) with stat cards, status filter tabs, Browse Services / Edit Profile links, worker availability toggle, and live `<BookingCard />` lists. Wired both in [App.jsx](client/src/App.jsx) and added dual-theme styles in [index.css](client/src/index.css).
- Checks pending: Owner walkthrough confirming dashboard counts and completed visit fees match MongoDB records in both themes.

## FF-205 - Approved by owner, 23 December 2026

- Owner verified customer and worker dashboards work. Marked FF-205 complete in [PROJECT_ROADMAP.md](PROJECT_ROADMAP.md). Committed and pushed through FF-205.

## FF-301 - Implemented, awaiting verification

- Backend: Added [adminController.js](server/src/controllers/adminController.js) and [adminRoutes.js](server/src/routes/adminRoutes.js) for `GET /api/admin/workers` (`?approval=`) and `PATCH /api/admin/workers/:id/approval`, mounted at `/api/admin` in [app.js](server/src/app.js) with `requireAuth` and `requireRole('admin')`. Complete profile check enforced before approval; rejection requires a 3–300 char reason and sets `available: false`. Worker resubmission (`resubmit: true`) already supported in `PATCH /api/worker/profile`.
- Frontend: Added [adminApi.js](client/src/api/adminApi.js) and [AdminDashboard.jsx](client/src/pages/admin/AdminDashboard.jsx) with Pending/Approved/Rejected/All tabs, worker details, inline Approve and Reject-with-reason controls. Wired `/admin` in [App.jsx](client/src/App.jsx) and added dual-theme styles in [index.css](client/src/index.css).
- Checks pending: Owner walkthrough rejecting/approving the pending worker, verifying rejection reason shows on `/worker` & `/profile`, resubmitting, approving, and seeing the worker appear in `/services`.

## FF-302, FF-303, FF-304, FF-305 - Implemented, awaiting final QA (FF-401..FF-405)

- **FF-302 (Admin monitoring):** Added `listAdminUsers` (`GET /api/admin/users`) in [adminController.js](server/src/controllers/adminController.js) and [adminRoutes.js](server/src/routes/adminRoutes.js), plus admin platform totals (`users`, `workers`, `counts`, `completedFeesPKR`) in [dashboardController.js](server/src/controllers/dashboardController.js). Updated [AdminDashboard.jsx](client/src/pages/admin/AdminDashboard.jsx) with summary stat cards and tabs for **Worker Applications**, **Bookings**, and **Users**.
- **FF-303 (Reviews & ratings):** Added [reviewController.js](server/src/controllers/reviewController.js) and [reviewRoutes.js](server/src/routes/reviewRoutes.js) (`POST /api/bookings/:id/review`), mounted in [app.js](server/src/app.js). Enforces customer ownership, `completed` status, integer 1–5 rating, and one-review-per-booking (backed by unique `bookingId` index → `409 REVIEW_EXISTS`). Included existing review in `getBooking` ([bookingController.js](server/src/controllers/bookingController.js)). Added [reviewApi.js](client/src/api/reviewApi.js) and [ReviewForm.jsx](client/src/components/common/ReviewForm.jsx) inside [BookingDetails.jsx](client/src/pages/BookingDetails.jsx).
- **FF-304 (404, responsive & feedback):** Added [NotFound.jsx](client/src/pages/NotFound.jsx) wildcard `*` route, dual-theme styles for all new controls (`.rating-picker`, admin tabs/forms), and loading/empty/error/retry states across screens.
- **FF-305 (Route wiring & cleanup):** Cleaned up unused `DashboardAccount` code in [App.jsx](client/src/App.jsx). All routes (`/`, `/services`, `/workers/:id`, `/book/:workerId`, `/bookings/:id`, `/profile`, `/customer`, `/worker`, `/admin`, `/login`, `/register`, `*`) are wired with role guards.
- **Remaining:** Run formal end-to-end verification matrix (`T01`–`T14`, `HQA`) in FF-401 through FF-405.

## FF-401 - Automated API matrix verified, 23 December 2026

- Added [server/tests/api.test.mjs](server/tests/api.test.mjs) and root `npm test` script in [package.json](package.json).
- Ran `node --test server/tests/api.test.mjs` against isolated `fixflow_test` (refuses non-`_test` URIs and cleans up all test docs afterward). Passed **1/1 suite (0 failed)** in **2.2s**, covering:
  - **T01** duplicate email registration (`409`) and blocked public admin signup (`400`)
  - **T02** wrong password (`401`)
  - **T03** non-admin access to `/api/admin/workers` and `/api/admin/users` (`403`)
  - **T04** pending worker hidden (`404`) and unbookable (`404`); direct `approval: 'approved'` ignored
  - **T05** past/invalid slot rejected (`400`)
  - **T06** concurrent bookings for the same worker & hour → **1 × `201`, 1 × `409`**
  - **T07** cancel releases slot and allows rebooking (`201`)
  - **T08** changing worker fee preserves original booking `feePKR` snapshot (`900`)
  - **T09** invalid status transition (`complete` on `pending`) blocked (`409`)
  - **T10** second customer denied access to another customer's booking (`404`)
  - **T11** early review (`409`), completed review (`201`), duplicate review (`409`), and live rating aggregation (`rating: 5, reviewCount: 1`).
- Also verified all server files pass `node --check` and `npm run build` succeeds cleanly.
