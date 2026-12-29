# FixFlow Coding Agent Handover

> Public service-directory update (2026-12-29): Four display-only cards for AC Repair, Carpentry, Painting and Cleaning use the first names Noor, Hassan, Sara and Hina, with no "Demo" word in the UI. They have no worker accounts, fee, phone, rating or booking route; the page states that bookings are not yet open. Commit `174cfb9` reached both GitHub branches and Vercel Production served its `Services-BjywghPH.js` asset. Client build passed; live `/services`, `/api/categories` and `/api/workers` returned 200. Browser visual inspection was unavailable.

> Production release 1155c45 includes readiness pings and browser security headers. Local follow-up awaiting deployment: configure the API for Mumbai (the region selected during Atlas setup), record connection/index initialization durations, defer Sharp until upload, and load the directory and worker detail screens on demand. Main bundle 498.70 kB; production build and four backend tests passed. Compare fresh production timings after rollout.

> Local readiness fix: /api/health now runs a bounded MongoDB ping. A stale heartbeat was reproduced against working local MongoDB and the endpoint returned 200; disconnected checks returned 503. Three live probes returned 200 before this change. Deployment and confirmation of the historical production failure cause remain pending.

> Local security and performance changes await review: Vercel HTML security headers, deferred account and dashboard code, responsive hero/footer imagery and deferred directory thumbnails. The client build and local Chrome render checks passed with the proposed headers. Check the actual headers and timings after deployment. The intermittent production health 503 remains unresolved.

> Custom domain HTTP and HTTPS variants reached `https://www.fixflowpk.click/` over valid HTTPS. Home and Services canonical links, `robots.txt` and the sitemap were published in `f87f1d4`. Search Console recrawl and the original mobile search result remain unverified.

> Footer release `070a59f` is on both GitHub branches and is Current in Vercel Production (`6eMBkEBHSNQsEtntZCj7MD4tiZk4`). The live footer shows `fixflow.support.pk@gmail.com` with the correct mail link. Browser checks confirmed Home, Services, two category links and both homepage anchors. The professional anchor worked when retried after the previous smooth scroll. The health endpoint returned 503 before returning 200 on a fresh request.

> The owner declined the local service-area map. `/services` uses the existing worker list and filters. The standalone cream and logo preview pages were removed. The live theme switch and screenshot evidence remain available. The cleanup is tracked on `redesign/fixflow-ui`.

> Latest release: `4276d89` was pushed to both `redesign/fixflow-ui` and Production branch `main`. Vercel reported deployment `EHEsdK8hkJPiB28GRybXsyms2sed` complete. The public homepage and database health returned 200. Signup verification and password-reset emails share a branded HTML template with a plain-text fallback in `server/src/controllers/accountEmail.js`. Focused tests passed (3/3). The owner will check the new design in their inbox.

> Production release: after owner identity verification, Vercel deployment `ACTumofjk5vmLVjdFS1f6JbaEGKR` built commit `2c85fe3` and is Ready / Production / Current on `https://fixflow-eight-beryl.vercel.app`. Includes Resend and signup/contact changes from `24b9b90`. Live homepage returned 200 and signed-out session returned 401 NO_SESSION. The initial health request returned 503 DATABASE_NOT_READY; a repeat returned 200 database ready and categories returned 200. The transient database failure remains worth monitoring. Build and three isolated email tests passed; actual signup/reset inbox delivery is still pending. Existing accounts without the pending-verification flag can sign in normally; any previously pending verification flag is enforced again. Production's configured Git branch was main; future redesign-branch pushes may create Preview deployments unless separately promoted.

> Public pages now render while the session restores in the background. Account routes use `SessionBoundary` to wait with an accessible spinner before applying guest and role guards. Build and isolated Chrome checks passed. Vercel rollout is pending.

> Booking Details now shares the other party's phone only after confirmation (`accepted`, `in_progress`, or `completed`). Both customer and worker see a labeled `tel:` link; pending, rejected, declined and cancelled bookings keep phone numbers hidden.

> Signup now requires a valid phone number for both customer and worker accounts. The server validates and stores it; existing accounts are unchanged and can add it from Profile.

> Atlas bootstrap verified six active categories and the first admin in `fixflow_staging`. After updating the Vercel database connection, the live homepage and health endpoint returned 200, the category endpoint returned six categories, and the signed-out session endpoint returned 401. The staging admin password was rotated, prior sessions invalidated, and live API login verified with HTTP 200. Worker onboarding and durable Atlas network access remain pending.

**Last updated:** 24 December 2026 (Pakistan time)
**Current Git branch:** `redesign/fixflow-ui`. The redesign snapshot is based on `38df1c3`. Use `git log -1 --oneline` and `git status --short --branch` for the current commit and tracking state.

> Current staging candidate `5150245` passed clean installation, production build, FF-401 and local production startup with a fresh database. [Verification results](PROGRESS.md#deployment-candidate-5150245). Next gate is staging HTTPS and a browser walkthrough across all three roles, followed by the release checks in the README.

> Local follow-up adds status filters to Admin Dashboard → Bookings. Include this change in the next release candidate if approved.

> Deployment hardening validates the production origin at startup, caps public directory database query time, and returns safe request-limit and encoding errors. Production FF-401 and origin checks passed locally. Verify HTTPS and trusted proxy settings on staging before going live.

> Staging deployment preparation targets pushed commit `5153f0d`. Render and Atlas account-side setup is pending. The owner requested six to eight worker profiles. Use the registration and approval workflow with consenting workers for live listings, or clearly labeled fictional profiles confined to staging.

> Render setup reached card verification. The owner approved preparing Vercel Hobby with the existing Atlas staging cluster. The local Vercel configuration passes build, production FF-401 and a local function smoke check. Push the Vercel files before importing the branch and verify actual Vercel routing, Atlas reachability and HTTPS flows on staging.

> Vercel staging serves the frontend at `https://fixflow-eight-beryl.vercel.app`. Live `/api/auth/me` returned a Vercel 404 and `/api/health` returned `DATABASE_NOT_READY`. A local rewrite fix routes nested endpoints through `api/entry.mjs` and passed the local rewrite smoke check. Push and redeploy after owner approval, then verify hosted API routing and Atlas connectivity.

> The owner approved UI-15, completing visual approval for the redesign. Final QA remains open.

> The owner moved deployment readiness ahead of the viva. A fresh backend pass at `51cb0e2` passed FF-401 and additional API checks in a disposable MongoDB database. See [PROGRESS.md](PROGRESS.md#pre-deployment-backend-verification) for coverage. The next release step is to choose the hosting target, configure HTTPS and the production database, and verify the deployed flows. FF-404 remains pending.

> The [security review](PROGRESS.md#pre-deployment-owasp-security-review) led to API no-store headers, browser security headers, opt-in trusted proxy configuration, per-account booking and upload limits, and redacted security events. The intended host still needs live HTTPS, proxy, alerting and capacity verification.

> Backend follow-up: Login compares against a public placeholder bcrypt hash for unknown accounts. The profile controllers use `returnDocument: 'after'`. The release snapshot includes the security middleware alongside the app and route changes.

> Direct `/admin` checks passed in Chrome and Express for all four account states. [Local read-load results](PROGRESS.md#direct-admin-access-and-local-traffic-check) use 25 concurrent requests and disposable data. Peak capacity on the intended host is still unknown.

> Worker profile photos now have [a crop preview](client/src/components/common/WorkerPhotoCrop.jsx) and a larger portrait on the account editor and public worker profile. The existing upload endpoint still validates the saved image and restricts upload to the signed-in worker.

> Worker acceptance now waits for a customer decision. The booking date list shows only saved working weekdays. Chrome and isolated API checks passed. Existing accepted bookings remain confirmed. See [booking follow-up](PROGRESS.md#customer-confirmation-and-working-day-selection).

> Customer and worker dashboards refresh booking statuses on focus and while visible. A completed customer booking links directly to the five-star review form until a review is submitted. Customers can send private complaints and suggestions from Booking Details for admins to read under Feedback.

> Customer and worker dashboard booking lists show newest requests first by `createdAt`, including within status tabs. Booking Details highlights the current timeline step in orange and disables manual resizing of the feedback message box.

> Workers see submitted stars under the Completed badge on each booking card. Booking Details and public worker profiles share `ReviewEntry` for the score, date and written review, which is styled as a quotation. Worker View Details shows the numeric score with the written review.

> Private feedback shows an inline confirmation after FixFlow accepts a complaint or suggestion.

> The admin Users directory opens on Customers and switches to Workers via role buttons with aligned icons and labels. Only the selected list is fetched through the existing admin-only API, which retains its 100-account limit per request.

> The service directory highlights active filters and puts Reset filters beside the section heading. Directory and worker profile City/Area controls share icon and label styling.

> Fresh Login fields start blank and unlock on field interaction. The browser handles saved-login suggestions on the fields. The signup redirect still carries only the newly registered email.

> The signup Customer option uses the Lucide `UserRound` person icon in [Register.jsx](client/src/pages/auth/Register.jsx).

> The [deployment preparation](PROGRESS.md#render-and-atlas-deployment-preparation) adds hosted binding, a database bootstrap and directory pagination. Chrome reached all 50 test workers. The [Render and Atlas steps](README.md#hosted-deployment-on-render-with-mongodb-atlas) still need to be run on staging.

## Mandatory Startup Reading Order

Before modifying any file, read these six files in order:

1. [AGENTS.md](AGENTS.md)
2. [HANDOVER.md](HANDOVER.md) *(this file)*
3. [UI_REDESIGN.md](UI_REDESIGN.md)
4. [PROJECT_ROADMAP.md](PROJECT_ROADMAP.md)
5. [PROGRESS.md](PROGRESS.md)
6. [VIVA_GUIDE.md](VIVA_GUIDE.md)

Then check `git status --short --branch` and `git log -1 --oneline`. Never store credentials or secrets in documentation.

---

## Live Project State

| Field | Current Value |
| --- | --- |
| **Last completed & approved task** | **UI-15 — Remaining Pages and Visual Consistency** |
| **Current active task** | FF-403 passed. T01–T14 and HQA have recorded verification. |
| **Pending approval** | Start FF-404 viva rehearsal and submission materials. |
| **Git snapshot** | The owner requested that the current redesign, worker profile requirements and documentation be committed and pushed to the existing GitHub remote on the feature branch. |
| **Exact next task** | Commit and push the deployment preparation with owner approval, then connect staging Render and Atlas and verify the hosted flows. FF-404 remains deferred. |

---

## Recent Design Decisions

- The owner declined WhatsApp booking notifications. The Twilio trial integration was removed. Booking updates stay in the existing dashboards.

- **Signup follow-up:** Signup opens Login with the newly created account's email locked in that form. The email comes from the server response via React Router state. Chromium verified that simulated older autofill could not change the login request's email. FF-402 separately verified both roles' account creation with disposable MongoDB.
- **Auth pages:** Login and registration share [AuthPageHeader.jsx](client/src/components/common/AuthPageHeader.jsx). Login keeps its narrow single-column card; registration uses a wider card with name and email side by side on larger screens, while retaining a single-column phone layout. The headings lead directly into the forms, and shorter screens scroll naturally.
- **Auth feedback:** Customer and Worker options keep fixed orange outlines. The signup form fades out before the role changes, then slides back with its entered values intact. Reduced motion switches roles immediately.
- **Shared Logout action:** The shared navigation renders Logout with the orange brand fill for Customer, Worker and Admin accounts. The theme toggle is unchanged.
- **Auth copy follow-up:** Removed the booking-management and professional-join descriptions from Login and Registration. The existing account headings now lead directly into the forms with slightly more separation. Chromium verified both routes in Dark and Warm Cream at 1440, 768, 390 and 360 px, with no horizontal overflow; the client build passed.
- **Footer motion:** Public footer links stay in normal flow. A page-colored cover slides up as the photo band enters view, and the FIXFLOW letters rise in a staggered sequence. Reduced-motion users see the final artwork immediately.
- **Footer photo and contact:** The public footer ends with the photo and FIXFLOW wordmark. The photo's upper 40% blends into the page background. A short copyright line sits above the photo and Public Contact shows the supplied WhatsApp number and email.
- **Page transition:** [PageTransition.jsx](client/src/components/common/PageTransition.jsx) eases into full orange at 400 ms on the GSAP timeline. Same-page anchors, desktop auth-to-auth navigation and reduced motion bypass the wipe.
- **Auth shared frame:** [AuthLayout](client/src/components/common/AuthLayout.jsx) keeps the photo panel mounted between Login and Signup. Login is on the right and Signup is on the left on desktop. The 460 ms swap moves the fade to the form edge and preserves the photo direction. Login adapts its height and spacing to shorter screens. Narrow screens use the one-column form.

- **Customer booking layout:** The owner removed the email verification trial and restored the previous signup and booking APIs. The new-booking form uses a focused [AppShell](client/src/components/common/AppShell.jsx) layout with a high-contrast back pill linking to the selected worker profile. Review the [booking previews](UI_REDESIGN.md) before final QA.

- **Navbar sizing:** The owner chose the original navbar sizing. The local shrink trial was reverted, and the navbar source and styles match the pushed version.

- **Worker profile navigation:** [AppShell](client/src/components/common/AppShell.jsx) resets both scroll containers on forward path changes, so opening a profile from the homepage starts at the top. Same-page filters, section anchors and browser history navigation bypass the reset.

- **Latest photo change:** The hero, desktop auth panel and public footer use Lisa Fotios's home-repair photograph. The footer reframes the worker's face above the wordmark. See [credits](README.md) and [previews](PROGRESS.md#auth-blend-and-footer-framing).
- **Required worker profile fields:** [Profile](client/src/pages/Profile.jsx) requires a photo, service category, city, area, explicit visit fee and at least one working day. The shared WorkerProfile validator enforces those requirements for save and admin approval. FF-402 verified focus on the missing photo, JPEG storage and profile reload with an isolated test account.
- **Personal details layout:** All three roles share a narrower account profile. Name, email and phone sit in three columns on wider screens and stack on phones.
- **Dual Theme (mandatory across all pages):** Dark (`#141110` canvas, `#FAF3E4` text, `#EF4A23` orange) and Warm Cream (`#FAF3E4` canvas, `#141110` text, `#EF4A23` orange), toggled via `ThemeToggle.jsx` and persisted in `localStorage` (`fixflow-theme`). No hardcoded colors outside `:root` tokens.
- **Typography (UI-01 approved):** Local `Archivo Variable` (weight `700`, width `72%` hero / `88%` headings / `85%` compact desktop nav), `DM Sans Variable` body/forms, `Space Grotesk Variable` logo wordmark.
- **Navbar (UI-02 approved):** Sticky floating pill header with equal outer grid tracks (centered nav pill), hand-drawn SVG link underlines, mobile hamburger menu, and role-aware bottom dock.
- **Hero & Marquee (UI-03 approved; marquee removed 24 Dec 2026):**
  - Full-viewport photographic hero (`100svh` desktop, `calc(100dvh - var(--dock-space))` mobile/tablet), floating Navbar overlay on Home only, a photo behind Dark/Cream scrims, `EXPERT HELP,` / `RIGHT AT HOME.`, underlined **Book a Service** CTA, and desktop-only Lenis smooth scroll (`useSmoothScroll.js`).
  - Per owner request on 24 Dec 2026, removed the bottom horizontal `.hero-marquee` strip and unused GSAP ScrollTrigger marquee code from `Hero.jsx` and `index.css`.
  - Updated Hero previews: [Dark 1440 px](docs/screenshots/ui03-hero-nomarquee-dark-1440.png) | [Cream 1440 px](docs/screenshots/ui03-hero-nomarquee-cream-1440.png)
- **Popular Services (UI-04 approved):**
  - The gap above the section is 43–48 px at desktop sizes and 32 px on narrow phones.
  - Reference-inspired framed photographic cards (`PopularServices.jsx`, `ServiceCard.jsx`) using `orange`, `sky`, `butter`, `sage`, `pink`, and derived `lavender` frame tokens, `01`–`06` index pills, circular `↗` arrows, dark bottom scrims, and bold uppercase `Archivo Variable` labels.
- **Featured Professionals (UI-05 approved):**
  - Editorial `FEATURED` / *`PROFESSIONALS`* heading, pill `VIEW ALL →` link, 2px borders, accented avatar rings, tabular PKR fees, pill `VIEW PROFILE ↗` buttons, and `ScrollTrigger` stagger reveal (`FeaturedProfessionals.jsx`, shared `WorkerCard.jsx`).
- **How It Works (UI-06 approved):**
  - Restored open dashed timeline with circular accented icon rings (`orange` / `sky` / `butter`), pill step numbers (`01`–`03`), hover ring fill, and editorial `HOW IT` *`WORKS`* heading (`HowItWorks.jsx`).
- **Become a Professional (UI-07 approved):**
  - Bold editorial recruitment banner (`BecomeProfessional.jsx`) with `TURN YOUR SKILLS / INTO EARNINGS.` heading, subtle orange corner tint, 2px borders, pill CTA with hover arrow nudge, and `ScrollTrigger` reveal. Role logic preserved (guest → `/register?role=worker`, worker → `/worker`, other roles → separate-account note).
- **UI-15 — Remaining Pages and Visual Consistency (approved):**
  - Updated `Profile.jsx` (`ACCOUNT PROFILE.` editorial heading, shared `<StatusBadge />` for worker approval, `.auth-error` alerts, single-line `.profile-button-row .booking-submit`) and `NotFound.jsx` (centered editorial `404` card with role-aware `Back to Dashboard` / `Back to Home` button).
  - **UI-15 Previews:**
    - Profile: [Dark 1440 px](docs/screenshots/ui15-profile-dark-1440.png) | [Cream 1440 px](docs/screenshots/ui15-profile-cream-1440.png) | [Cream 390 px](docs/screenshots/ui15-profile-cream-390.png)
    - 404: [Dark 1440 px](docs/screenshots/ui15-404-dark-1440.png) | [Cream 1440 px](docs/screenshots/ui15-404-cream-1440.png) | [Dark 390 px](docs/screenshots/ui15-404-dark-390.png)
- **UI-14 — Admin Dashboard (approved):**
  - Updated `AdminDashboard.jsx` (`ADMIN DASHBOARD.` editorial heading, colored top accent strips on 5 summary cards with full-width mobile `Completed fees` highlight, `.auth-error` alerts) and polished `.admin-reject-form` in `client/src/index.css` (uppercase label, `--canvas` input fill, orange focus ring). All admin tabs, approval/rejection flows, bookings list, and user directory preserved.
  - **UI-14 Previews:**
    - Dark: [1440 px](docs/screenshots/ui14-admin-dark-1440.png) | [768 px](docs/screenshots/ui14-admin-dark-768.png) | [390 px](docs/screenshots/ui14-admin-dark-390.png)
    - Cream: [1440 px](docs/screenshots/ui14-admin-cream-1440.png) | [768 px](docs/screenshots/ui14-admin-cream-768.png) | [390 px](docs/screenshots/ui14-admin-cream-390.png)
- **UI-13 — Worker Dashboard (approved):**
  - Updated `WorkerDashboard.jsx` (`WORKER DASHBOARD.` heading, colored top accent strips on summary cards, full-width mobile earnings highlight card via `.stat-card.stat-highlight`, `.auth-error` alert). All approval banners, availability toggle, Edit Profile button, filter tabs, and booking actions preserved.
  - **UI-13 Previews:**
    - Dark: [1440 px](docs/screenshots/ui13-worker-dark-1440.png) | [768 px](docs/screenshots/ui13-worker-dark-768.png) | [390 px](docs/screenshots/ui13-worker-dark-390.png)
    - Cream: [1440 px](docs/screenshots/ui13-worker-cream-1440.png) | [768 px](docs/screenshots/ui13-worker-cream-768.png) | [390 px](docs/screenshots/ui13-worker-cream-390.png)
- **UI-12 — Customer Dashboard (approved):**
  - Redesigned `CustomerDashboard.jsx` and shared `.dashboard-*` / `.stat-*` / `.filter-tab*` styles in `client/src/index.css` (`CUSTOMER DASHBOARD.` heading, colored top accent strips on 2px-bordered stat cards, pill filter tabs, `.auth-error` alert, responsive 2×2 mobile stat grid).
  - **UI-12 Previews:**
    - Dark: [1440 px](docs/screenshots/ui12-customer-dark-1440.png) | [768 px](docs/screenshots/ui12-customer-dark-768.png) | [390 px](docs/screenshots/ui12-customer-dark-390.png)
    - Cream: [1440 px](docs/screenshots/ui12-customer-cream-1440.png) | [768 px](docs/screenshots/ui12-customer-cream-768.png) | [390 px](docs/screenshots/ui12-customer-cream-390.png)
- **UI-11 — Booking Pages (approved):**
  - Redesigned `BookService.jsx` (`BOOK {worker.name}.` editorial heading, subtle corner tint, 2px-bordered visit fee pill, uppercase slot/field labels, pill hourly slot buttons, `.auth-error` alert, pill submit CTA) and `BookingDetails.jsx` (`{category} Visit.` heading, uppercase pill status badges, pill action buttons, dashed vertical status timeline).
  - Zero hardcoded colors outside `:root` tokens. All validation, `409 SLOT_TAKEN` refresh, state-machine permissions, and privacy-aware contact visibility remain untouched.
  - **UI-11 Previews:**
    - Book Service Dark: [1440 px](docs/screenshots/ui11-book-dark-1440.png) | [768 px](docs/screenshots/ui11-book-dark-768.png) | [390 px](docs/screenshots/ui11-book-dark-390.png)
    - Book Service Cream: [1440 px](docs/screenshots/ui11-book-cream-1440.png) | [768 px](docs/screenshots/ui11-book-cream-768.png) | [390 px](docs/screenshots/ui11-book-cream-390.png)
    - Booking Details Dark: [1440 px](docs/screenshots/ui11-details-dark-1440.png) | [768 px](docs/screenshots/ui11-details-dark-768.png) | [390 px](docs/screenshots/ui11-details-dark-390.png)
    - Booking Details Cream: [1440 px](docs/screenshots/ui11-details-cream-1440.png) | [768 px](docs/screenshots/ui11-details-cream-768.png) | [390 px](docs/screenshots/ui11-details-cream-390.png)
- **UI-10 — Service Directory and Worker Profiles (approved):**
  - Redesigned `Services.jsx` (`FIND A PROFESSIONAL.` editorial heading, count pill, 2px-bordered filter bar with uppercase labels, pill Reset button) and `WorkerProfile.jsx` (Back to Services link, accented avatar ring, uppercase condensed name, location/schedule chips, 2px-bordered booking box with tabular PKR fee & pill CTA, polished About/Reviews cards).
  - Zero hardcoded colors outside `:root` tokens. All URL query filters, retry/empty states, and API contracts preserved.
  - **UI-10 Previews:**
    - Services Dark: [1440 px](docs/screenshots/ui10-services-dark-1440.png) | [768 px](docs/screenshots/ui10-services-dark-768.png) | [390 px](docs/screenshots/ui10-services-dark-390.png)
    - Services Cream: [1440 px](docs/screenshots/ui10-services-cream-1440.png) | [768 px](docs/screenshots/ui10-services-cream-768.png) | [390 px](docs/screenshots/ui10-services-cream-390.png)
    - Worker Profile Dark: [1440 px](docs/screenshots/ui10-profile-dark-1440.png) | [768 px](docs/screenshots/ui10-profile-dark-768.png) | [390 px](docs/screenshots/ui10-profile-dark-390.png)
    - Worker Profile Cream: [1440 px](docs/screenshots/ui10-profile-cream-1440.png) | [768 px](docs/screenshots/ui10-profile-cream-768.png) | [390 px](docs/screenshots/ui10-profile-cream-390.png)
- **UI-09 — Login and Registration Pages (approved):**
  - Standalone editorial auth layout (`Login.jsx`, `Register.jsx`, `.auth-*` styles in `client/src/index.css`) with subtle radial orange corner glow, Back to Home link, real `<Logo />` + `<ThemeToggle />` top bar, uppercase condensed `Archivo Variable` headings with italic orange emphasis, 2px borders (crisp ink in Cream mode), styled password visibility toggles, pill primary CTAs with hover arrow nudge, and Customer/Worker icon role cards on Register. *(Removed `MEMBER ACCESS` / `JOIN FIXFLOW` eyebrow pills per owner request.)*
  - Zero hardcoded colors outside `:root` tokens. All auth logic, validation, `?role=worker` preselection, and query preservation when switching between `/login` and `/register` remain intact.
  - **UI-09 Previews:**
    - Login Dark: [1440 px](docs/screenshots/ui09-login-dark-1440.png) | [768 px](docs/screenshots/ui09-login-dark-768.png) | [390 px](docs/screenshots/ui09-login-dark-390.png)
    - Login Cream: [1440 px](docs/screenshots/ui09-login-cream-1440.png) | [768 px](docs/screenshots/ui09-login-cream-768.png) | [390 px](docs/screenshots/ui09-login-cream-390.png)
    - Register Dark: [1440 px](docs/screenshots/ui09-register-dark-1440.png) | [768 px](docs/screenshots/ui09-register-dark-768.png) | [390 px](docs/screenshots/ui09-register-dark-390.png)
    - Register Cream: [1440 px](docs/screenshots/ui09-register-cream-1440.png) | [768 px](docs/screenshots/ui09-register-cream-768.png) | [390 px](docs/screenshots/ui09-register-cream-390.png)
- **UI-07 Previews:**
  - Dark: [1440 px](docs/screenshots/ui07-dark-1440.png) | [768 px](docs/screenshots/ui07-dark-768.png) | [390 px](docs/screenshots/ui07-dark-390.png)
  - Cream: [1440 px](docs/screenshots/ui07-cream-1440.png) | [768 px](docs/screenshots/ui07-cream-768.png) | [390 px](docs/screenshots/ui07-cream-390.png)

---

## Functional Backend & Core App Status (`FF-101`–`FF-401`)

All core MERN features are built and committed on `main` / `38df1c3`:
- **FF-101–103:** Workspaces, MongoDB readiness, 5 Mongoose models, repeatable `fixflow_demo` seed, bcrypt auth, HTTP-only JWT cookies, `sessionVersion` logout invalidation, role guards.
- **FF-104:** Original 7-section homepage (`H1`–`H7`) + dual theme.
- **FF-105 & FF-201:** Public worker profile, 14-day PKT slot picker, booking creation with fee snapshot, searchable/filterable `/services` directory with URL query persistence.
- **FF-202–205:** Personal/worker profile & weekly schedule editing, partial unique slot index (`409 SLOT_TAKEN`), atomic booking state machine + privacy-aware contact info, Customer & Worker dashboards with MongoDB-aggregated totals.
- **FF-301–305:** Admin dashboard (approval/rejection with reason, resubmission, users directory, bookings overview, totals), 1–5 star customer reviews (one per completed booking), 404 page, and route guard cleanup.
- **FF-401:** `npm.cmd test` passed T01–T11 API coverage against a disposable local database. FF-402 verified T12, T13 and HQA with Chromium. FF-403 verified T14 with a clean cached install and Chromium restricted to loopback.

---

## Workspace Files in the Redesign Snapshot

- **Modified:** `.gitignore`, `PROGRESS.md`, `VIVA_GUIDE.md`, `client/package.json`, `client/src/App.jsx`, `client/src/components/common/Footer.jsx`, `client/src/components/common/Navbar.jsx`, `client/src/context/AuthContext.jsx`, `client/src/components/home/BecomeProfessional.jsx`, `client/src/components/home/FeaturedProfessionals.jsx`, `client/src/components/home/Hero.jsx`, `client/src/components/home/HowItWorks.jsx`, `client/src/components/home/PopularServices.jsx`, `client/src/components/home/ServiceCard.jsx`, `client/src/index.css`, `client/src/pages/BookingDetails.jsx`, `client/src/pages/Home.jsx`, `client/src/pages/NotFound.jsx`, `client/src/pages/Profile.jsx`, `client/src/pages/Services.jsx`, `client/src/pages/WorkerProfile.jsx`, `client/src/pages/admin/AdminDashboard.jsx`, `client/src/pages/auth/Login.jsx`, `client/src/pages/auth/Register.jsx`, `client/src/pages/customer/BookService.jsx`, `client/src/pages/customer/CustomerDashboard.jsx`, `client/src/pages/worker/WorkerDashboard.jsx`, `package-lock.json`
- **Untracked:** `AGENTS.md`, `HANDOVER.md`, `UI_REDESIGN.md`, `client/src/components/common/AuthBackdrop.jsx`, `client/src/components/common/PageTransition.jsx`, `client/src/hooks/useSmoothScroll.js`, `docs/screenshots/ui01-*.png` through `docs/screenshots/ui15-*.png`

The source changes, project documentation and UI previews belong in the redesign snapshot. Local runtime configuration, dependency directories and ignored design references stay in the workstation.

---

## Important File Locations

| Purpose | Path |
| --- | --- |
| Global styles & dual-theme tokens | [client/src/index.css](client/src/index.css) |
| Pre-paint theme detection | [client/index.html](client/index.html) |
| Theme context & toggle | [ThemeContext.jsx](client/src/context/ThemeContext.jsx), [ThemeToggle.jsx](client/src/components/common/ThemeToggle.jsx) |
| Auth context & HTTP client | [AuthContext.jsx](client/src/context/AuthContext.jsx), [http.js](client/src/api/http.js) |
| App routes & shared layout | [App.jsx](client/src/App.jsx), [AppShell.jsx](client/src/components/common/AppShell.jsx) |
| Navbar & Hero | [Navbar.jsx](client/src/components/common/Navbar.jsx), [Hero.jsx](client/src/components/home/Hero.jsx), [useSmoothScroll.js](client/src/hooks/useSmoothScroll.js) |
| Homepage sections | [Home.jsx](client/src/pages/Home.jsx), `client/src/components/home/` |
| Core pages | `client/src/pages/{Services,WorkerProfile,Profile,BookingDetails,NotFound}.jsx`, `auth/`, `customer/`, `worker/`, `admin/` |
| Hero & service photos | `client/src/assets/images/` *(never AI-generated)* |
| Express entry & app | [server.js](server/src/server.js), [app.js](server/src/app.js), [db.js](server/src/config/db.js) |
| Models / Routes / Controllers | `server/src/{models,routes,controllers,middleware}/` |
| Demo seed script | [seed.js](server/src/scripts/seed.js) |
| Design reference (read-only, ignored) | `design-reference/frontend/` |

---

## Known Bugs & Pending Verification

1. **UI-03 mobile screenshot freshness:** The `390 px` UI-03 screenshots (`ui03-dark-390.png`, `ui03-cream-390.png`) were captured immediately before a 1-line tweak changing mobile `.hero-section` `min-height` to `calc(100dvh - var(--dock-space))`. `npm run build` passed afterward; refresh mobile captures if requested.
2. **Backend test suite isolation:** `npm.cmd test` creates a fresh, generated database on local MongoDB. It rejects `TEST_MONGODB_URI` and removes only the database created by that run. The suite emitted Mongoose deprecation warnings for existing controller options.
3. **Final QA open items (`FF-401`–`FF-405`):**
   - FF-402 verified that `Profile.jsx` blocks saving after a failed personal-details request and preserves the stored phone. The booking conflict message was previously verified with a browser fixture and the API conflict was verified in FF-401.
   - `/customer/bookings` dedicated route is absent (booking history currently lives on `/customer`).
   - `adminController.js` approval vs. worker availability edge case and consistent pagination across lists.
   - `README.md` flags unresolved rights/watermark on `service-painter.jpg` and the six supplied service photos — resolve before public deployment.
   - Local production startup is documented in [README.md](README.md#local-production-build). FF-403 verified direct SPA reloads and same-origin API access.

---

## Development Startup Commands

Run from `D:\Fix-Flow` in PowerShell. Check if port `5174` / `5019` is already listening before starting a duplicate demo server.

```powershell
Set-Location D:\Fix-Flow
git status --short --branch
git log -1 --oneline
Get-Service MongoDB

# Preferred for previews and viva demo (uses fixflow_demo)
npm.cmd run dev:demo

# Normal development (uses fixflow)
npm.cmd run dev

# Quick client production build check
npm.cmd run build
```

| Mode | Client URL | API Health URL | Database |
| --- | --- | --- | --- |
| Demo | `http://127.0.0.1:5174/` | `http://127.0.0.1:5019/api/health` | `fixflow_demo` |
| Normal | `http://127.0.0.1:5173/` | `http://127.0.0.1:5000/api/health` | `fixflow` |

*Note: Local demo passwords and signing keys live only in the git-ignored `server/.env` (use `server/.env.example` as a template on a fresh checkout). Never print or commit secret values. At the time of this update, port `5174` was already running in the background.*

---

## After Every Task

Update **HANDOVER.md**, **UI_REDESIGN.md** (for UI phases), **PROGRESS.md**, and **VIVA_GUIDE.md** after every task or meaningful milestone — including partial, interrupted, or blocked work — and stop for explicit owner approval before advancing.

## Current email integration (local, not deployed)

Resend transactional email support is restored locally after the previous Brevo integration was removed. `server/src/controllers/accountEmail.js` sends verification and password-reset links through Resend using `RESEND_API_KEY`, `EMAIL_FROM` and `CLIENT_ORIGIN`; secret values remain in the ignored local `server/.env`. New accounts require verification only when those values are configured, so existing/demo accounts remain usable when mail is unavailable. Tokens are hashed, expire after 20 minutes, routes are rate-limited, and password reset increments `sessionVersion` to revoke old cookies. Client routes are `/verify-email`, `/forgot-password` and `/reset-password`. Build and Node syntax checks passed; Vercel variables and live delivery are still pending. No commit, push or deployment was performed.
