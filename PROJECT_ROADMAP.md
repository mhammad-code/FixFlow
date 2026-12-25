# FixFlow | Semester project implementation roadmap

**Expert Help, Right at Home.**

FixFlow connects households with local electricians, plumbers and other service providers. A customer compares approved workers, schedules a visit and reviews completed work. Workers manage requests. An administrator controls who can appear in search.

**Build deadline** Saturday, 26 December 2026, Pakistan time. **Final demonstration** Monday, 28 December 2026. Reserve Sunday for rehearsal and recovery.

**Status** FF-101 through FF-103 verified. See [PROGRESS.md](PROGRESS.md) for evidence and outstanding work.

## 1. Instructions for the coding agent

Use the following as the initial task when implementation is authorized.

> Begin with read-only analysis. Use the starter prompt in Appendix A. After approval, follow FF-101 through FF-405 one task at a time. Stop after each task for feedback. When a task contains several UI sections, each section requires separate approval. Track pending verification separately from implementation.

**Approval workflow.** The owner approved the seven-section plan and minimal visual direction. Individual implementations still need review. When FF-104 begins, start with H1. For each section, show a desktop and mobile preview, list missing assets and explain what works. Stop and ask for approval. Apply requested revisions to that section and present it again. Only explicit approval unlocks the next section. Record the decision in PROGRESS.md. A deadline or an instruction to follow the roadmap does not waive this rule. Apply the same review process to subsequent page sections.

- Use **FixFlow** everywhere. Remove legacy branding from reused UI. Preserve unrelated work and avoid overwriting an existing project.
- Prefer plain JavaScript and small, understandable React components. Explain each milestone in simple English for a student preparing for a viva.
- Keep a short PROGRESS.md with task ID, changed files, checks run, results, remaining issues and next task. Update completed checkboxes only after verification.
- If starting late, follow the task dependencies below. Drop optional work first. Keep a working local demo at the end of each day.
- Use real Express APIs and MongoDB for application data. Seeded records are acceptable. Browser-only role switches, fake authentication, hardcoded metrics and simulated API success do not satisfy acceptance criteria.
- Do not publish externally, push to a remote, delete data or buy services without authorization. Provide local startup instructions regardless of hosting.

## 2. Scope and working assumptions

| Priority | Deliverable |
|---|---|
| Required | Responsive landing page, public service directory, worker profiles, registration, login, logout, server-enforced roles, worker approval, date and time selection, booking decisions, tracking, cancellation, history, ratings and reviews, three dashboards |
| If all required checks pass | In-app booking notifications, light theme, favorites, hosted demo |
| Future iteration | Live chat, quotes and bidding, GPS, OTP, online payments, commissions, emergency dispatch, AI features |

**Defaults to keep the semester build manageable**

- Use Pakistani rupees, English interface text and Lahore as the sample city. Support city and area filters without GPS. Use fictional names and addresses in demos.
- Start with Electrical, Plumbing, AC Repair, Carpentry, Painting and Cleaning. Each worker has one category, one city and one area in this version.
- Display a fixed visit fee in PKR. Materials and extra work are agreed separately. Payment is cash after service. A completed visit does not prove that cash was collected.
- One visit occupies one fixed one-hour slot, starting on the hour from 09:00 through 17:00 Pakistan time. Offer the next 14 calendar days including today. Skip expired slots and unavailable days. No recurring bookings.
- Only the admin seed command creates administrators. A worker starts pending and can sign in to complete a profile. Only approved, available workers can receive bookings.

## 3. Frontend design brief

### Primary reference

Use the website mockup inside the supplied Instagram Reel screenshot, slide 4/9, with the heading “HOMES MADE FOR TODAY”. The source image is named **WhatsApp Image 2026-12-23 at 11.22.19 AM.webp**. [Original screenshot for the owner](https://chatgpt.com/library?file_id=libfile_8704b97517a08191b5e0e3dbe6fe7a0b&account_id=cf48df3b-89fd-480d-a675-a9698b33fbd2).

For an external agent, attach the screenshot alongside this file or place a copy in docs/reference/fixflow-hero.webp. The private link may require the owner's account. The specification below is sufficient to proceed if the image is unavailable.

**Use only the central dark website panel.** In the 714 × 1599 screenshot it occupies approximately x=100–616 and y=508–879. Ignore the phone status bar, Instagram controls, outer orange presentation background, reel caption and social counters. Create original FixFlow assets and copy. Do not embed the screenshot as a webpage or reproduce the real estate brand.

### Approved homepage order

The homepage has exactly seven sections. Build one React component per section. The order is intentional. Service categories appear before individual professionals. Keep the reference card style in H4 without duplicating the row inside the hero.

| ID | Component | Purpose and acceptance check |
|---|---|---|
| H1 | Navbar | Reach the directory, in-page links and account screens from desktop and mobile |
| H2 | Hero | Make booking the first clear action and preserve the reference silhouette |
| H3 | Popular Services | Open the directory with one category selected |
| H4 | Featured Professionals | Compare workers and open the correct profile |
| H5 | How It Works | Explain the booking journey in three steps |
| H6 | Become a Professional | Open registration with the worker role selected |
| H7 | Footer | Provide useful navigation and verified contact details |

#### H1. Navbar

Use a compact header with a fine divider. Place [FixFlow logo] or the plain text name at left, Home, Services, How It Works and Become a Professional in the center, and Login and Sign Up at right. Link to /, /services, /#how-it-works, /#become-a-professional, /login and /register respectively. Signed-in users see Dashboard, Profile and Logout instead of guest actions. Make the mobile menu keyboard accessible and close it after navigation.

#### H2. Hero

- Headline **Expert Help, Right at Home.** Use bold uppercase geometric type, ideally split after the comma.
- Supporting line “Find local professionals for everyday home repairs and maintenance.”
- One orange **Book a Service** button opens /services. No secondary CTA, counters or avatar clusters.
- Keep copy on the left and [professional worker photo] on the right. Prefer one high-quality photograph with a clear subject, cool shadows and warm interior light when supplied.
- Match the curved cutout in the reference. At desktop width the image starts around 52% across the top and expands leftward to about 34% at the bottom. Use an SVG clipPath or CSS mask with two or three rounded steps. Keep text clear of the subject. Use a rounded rectangle fallback on mobile.

#### H3. Popular Services

Use six compact icon cards in this order. Map the visible labels to category slugs and keep the seed data consistent.

| Label | Slug | Lucide icon |
|---|---|---|
| Electrician | electrical | Zap |
| Plumber | plumbing | Wrench |
| AC Repair | ac-repair | Snowflake |
| Carpenter | carpentry | Hammer |
| Painter | painting | PaintRoller |
| Cleaning | cleaning | Sparkles |

Each card opens /services?category=<slug> using its actual slug. Use six columns on wide screens, three on tablets and two on phones when space permits. Display the icon and label without paragraphs or additional buttons.

#### H4. Featured Professionals

Use up to three compact charcoal cards in a desktop row, following the screenshot's thumbnail and text layout. Stack them on phones. Show profile photo, name, profession, experience, rating with review count, starting visit fee in PKR and **View Profile** linking to /workers/:id. Use approved, available workers only. Prefer the highest rated, with stable ordering for ties. Show “New” for a real profile with no reviews. Show a useful empty state if none qualify. Never duplicate cards to fill the row.

#### H5. How It Works

Set the section ID to how-it-works. Use a simple numbered row on desktop and a vertical list on mobile. Keep the steps short and use consistent line icons.

1. **Choose a Service** — Select the type of help you need.
2. **Select a Professional** — Compare profiles, availability and visit fees.
3. **Book an Appointment** — Choose a time and send your request for confirmation.

#### H6. Become a Professional

Set the section ID to become-a-professional. Use a quiet charcoal panel with **Turn Your Skills Into Earnings.** and “Set your availability and manage service requests in one place.” The **Join as a Professional** action opens /register?role=worker for guests. Existing workers go to their dashboard. For other signed-in roles, explain that worker registration requires a separate account. Never silently change a user's role.

#### H7. Footer

Include FixFlow branding, quick links, the same six service links, the WhatsApp contact number and the supplied email address. Place the current-year copyright in the brand column above the public footer photo. Keep social profile links out of the footer.

### Photography policy

Use only real photographs supplied by the owner or obtained from a verifiable photographer under a suitable license. Never generate images with AI or use AI-generated stock. Save permitted assets locally and document the photographer, URL, license and attribution. If provenance is unclear, use [photo needed] and request a replacement. Do not present a stock model as a registered worker.

### Minimal design requirements

- Center the content within 1240 px. Use a near-black canvas, generous whitespace, aligned gutters and a consistent grid. Use 24–48 px desktop gutters and 16 px mobile gutters. Separate sections with spacing or a subtle divider.
- Use orange sparingly for primary actions, active states and small accents. Use a restrained white and gray type hierarchy. Keep the curved hero photo as the main visual feature.
- Use simple rounded cards, consistent Lucide line icons and flat buttons. Avoid glow, gradients, glass effects, heavy shadows, decorative badges, autoplay, parallax and animated counters.
- Limit animation to subtle hover, focus and menu transitions. Support reduced motion. Keep the same minimal styling across the directory, forms and dashboards.
- Exclude testimonials, FAQ, blog, newsletter, statistics strips, extra banners and any eighth section unless the owner revises the scope.
- **Content integrity.** Never invent logos, customer quotes, ratings, counts, photos, prices or contact information. During design review use bracketed placeholders such as [worker photo], [name], [experience], [rating], [review count] and [visit fee]. Use verified API values when available. Keep technical test fixtures isolated from public content.

### Design tokens and behavior

| Token | Default |
|---|---|
| Canvas / panel / card | #0D0D0D / #121212 / #1D1D1F |
| Divider / main text / secondary text | #303034 / #FFFFFF / #B8B8BF |
| Brand / CTA text / ratings | #FF6B00 / #101010 / #FFC857 |
| Display / UI type | Space Grotesk Bold or similar geometric sans / Inter or system sans |
| Scale | 8 px spacing grid, 12–18 px card radii, 16 px body, fluid 36–76 px hero |
| Motion | 150–200 ms hover, focus and menu transitions, respect reduced motion |

- Reuse the same palette, spacing, buttons, labels and typography on all pages. Dashboards should favor readable data, concise status labels and clear actions.
- Below 768 px, collapse navigation, stack copy above the photo, simplify the mask, and stack cards. Use full-width form controls. At tablet sizes allow two columns. Convert dashboard tables into labeled cards on narrow screens.
- Verify 360, 768 and 1440 px layouts. No clipped words, hidden actions, horizontal page overflow or image covering text. Provide keyboard focus, labels, meaningful alt text, accessible contrast, text alongside status colors and comfortable touch targets.
- Use owner-approved local imagery with credits in the README. No unreliable image hotlinks. Reserve image space during loading. Keep demo functionality usable without remote fonts or images.
- Capture desktop and mobile screenshots for review. Compare the first viewport against the reference for headline hierarchy, stepped photo edge, orange CTA and card density.

## 4. Simple MVC architecture and repository layout

| Layer | Choice |
|---|---|
| Client | React, Vite, React Router, Tailwind CSS, Lucide React, Axios |
| Interface | Reusable components, optional shadcn/ui primitives and Motion for React if already available |
| Server | Node.js LTS, Express, JavaScript ES modules, Mongoose |
| Data | MongoDB locally for the viva, Atlas optional |
| Auth | bcrypt password hashing, signed expiring JWT in an HTTP-only cookie |
| Tests | Final phase only. Use the Node test runner and Supertest for API tests, plus manual browser checks |

### 4.1 Approved project structure

Use npm workspaces for a fresh project. Keep the frontend grouped by page, role and feature. Keep the backend grouped by MVC responsibility. Create files as their features are approved. This tree shows the target layout, not a request to generate empty files in FF-101. If an existing project differs, explain the mapping before moving files.

```text
FixFlow/
├── client/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── src/
│       ├── assets/
│       │   └── images/
│       ├── components/
│       │   ├── common/
│       │   │   ├── AppShell.jsx
│       │   │   ├── Navbar.jsx
│       │   │   ├── Footer.jsx
│       │   │   ├── Button.jsx
│       │   │   ├── WorkerCard.jsx
│       │   │   ├── FilterBar.jsx
│       │   │   ├── SlotPicker.jsx
│       │   │   ├── BookingCard.jsx
│       │   │   ├── StatusBadge.jsx
│       │   │   ├── ReviewForm.jsx
│       │   │   ├── ConfirmDialog.jsx
│       │   │   └── EmptyState.jsx
│       │   └── home/
│       │       ├── Hero.jsx
│       │       ├── PopularServices.jsx
│       │       ├── FeaturedProfessionals.jsx
│       │       ├── HowItWorks.jsx
│       │       └── BecomeProfessional.jsx
│       ├── pages/
│       │   ├── auth/
│       │   │   ├── Login.jsx
│       │   │   └── Register.jsx
│       │   ├── customer/
│       │   │   ├── CustomerDashboard.jsx
│       │   │   ├── BookService.jsx
│       │   │   └── MyBookings.jsx
│       │   ├── worker/
│       │   │   ├── WorkerDashboard.jsx
│       │   │   └── ManageBookings.jsx
│       │   ├── admin/
│       │   │   └── AdminDashboard.jsx
│       │   ├── Home.jsx
│       │   ├── Services.jsx
│       │   ├── WorkerProfile.jsx
│       │   ├── Profile.jsx
│       │   ├── BookingDetails.jsx
│       │   └── NotFound.jsx
│       ├── api/
│       │   ├── http.js
│       │   ├── authApi.js
│       │   ├── userApi.js
│       │   ├── categoryApi.js
│       │   ├── bookingApi.js
│       │   ├── workerApi.js
│       │   ├── reviewApi.js
│       │   ├── dashboardApi.js
│       │   └── adminApi.js
│       ├── context/
│       │   └── AuthContext.jsx
│       ├── App.jsx
│       ├── index.css
│       └── main.jsx
├── server/
│   ├── package.json
│   ├── .env.example
│   ├── tests/
│   └── src/
│       ├── config/
│       │   └── db.js
│       ├── models/
│       │   ├── User.js
│       │   ├── WorkerProfile.js
│       │   ├── Booking.js
│       │   ├── Category.js
│       │   └── Review.js
│       ├── controllers/
│       │   ├── authController.js
│       │   ├── userController.js
│       │   ├── categoryController.js
│       │   ├── bookingController.js
│       │   ├── workerController.js
│       │   ├── adminController.js
│       │   ├── dashboardController.js
│       │   └── reviewController.js
│       ├── routes/
│       │   ├── authRoutes.js
│       │   ├── userRoutes.js
│       │   ├── categoryRoutes.js
│       │   ├── bookingRoutes.js
│       │   ├── workerRoutes.js
│       │   ├── adminRoutes.js
│       │   ├── dashboardRoutes.js
│       │   └── reviewRoutes.js
│       ├── middleware/
│       │   ├── authMiddleware.js
│       │   ├── roleMiddleware.js
│       │   ├── validationMiddleware.js
│       │   └── errorMiddleware.js
│       ├── scripts/
│       │   └── seed.js
│       ├── app.js
│       └── server.js
├── docs/
│   ├── reference/
│   ├── screenshots/
│   └── API.md
├── package.json
├── package-lock.json
├── PROJECT_ROADMAP.md
├── PROGRESS.md
├── VIVA_GUIDE.md
├── README.md
└── .gitignore
```

**Entry points.** Start at client/src/main.jsx to see how React mounts. Open App.jsx for page routes and AuthContext.jsx for session state. Home.jsx composes H1–H7, including shared navigation and footer through AppShell exactly once. The shared Axios configuration belongs in api/http.js. On the server, server.js connects through config/db.js and starts the listener. app.js exports Express, mounts routes and registers error handling last.

### 4.2 Viva lookup table

Use Ctrl+P in VS Code and type the filename. These are planned locations. The live guide must point to actual code as it is implemented. Paths in this table are relative to the folders in section 4.1.

| Feature | Start in React | Client API | Express route file | Controller function | Main models |
|---|---|---|---|---|---|
| Sign in | Login.jsx, AuthContext.jsx | authApi.js | authRoutes.js | authController.login | User |
| Register | Register.jsx | authApi.js | authRoutes.js | authController.register | User, WorkerProfile |
| Personal details | Profile.jsx | userApi.js | userRoutes.js | userController.updateProfile | User |
| Categories | PopularServices.jsx | categoryApi.js | categoryRoutes.js | categoryController.listCategories | Category |
| Search and filters | Services.jsx, FilterBar.jsx | workerApi.js | workerRoutes.js | workerController.listWorkers | WorkerProfile, User, Review |
| Professional profile | WorkerProfile.jsx | workerApi.js | workerRoutes.js | workerController.getWorker | WorkerProfile, Review |
| Visit availability | BookService.jsx, SlotPicker.jsx | workerApi.js | workerRoutes.js | workerController.getSlots | WorkerProfile, Booking |
| Book a service | BookService.jsx | bookingApi.js | bookingRoutes.js | bookingController.createBooking | WorkerProfile, Booking |
| Booking history | MyBookings.jsx | bookingApi.js | bookingRoutes.js | bookingController.listBookings | Booking |
| Booking details | BookingDetails.jsx | bookingApi.js | bookingRoutes.js | bookingController.getBooking | Booking |
| Accept, reject, start, complete or cancel | ManageBookings.jsx, MyBookings.jsx | bookingApi.js | bookingRoutes.js | bookingController.updateBookingStatus | Booking |
| Worker schedule and fees | Profile.jsx | workerApi.js | workerRoutes.js | workerController.updateWorkerProfile | WorkerProfile |
| Worker approval | AdminDashboard.jsx | adminApi.js | adminRoutes.js | adminController.updateApproval | WorkerProfile |
| Ratings and reviews | ReviewForm.jsx | reviewApi.js | reviewRoutes.js | reviewController.createReview | Booking, Review |
| Dashboard totals | CustomerDashboard.jsx, WorkerDashboard.jsx, AdminDashboard.jsx | dashboardApi.js | dashboardRoutes.js | dashboardController.getDashboard | Booking, User, WorkerProfile |

Keep the endpoints in section 8 unchanged. For example, reviewRoutes.js handles POST /api/bookings/:id/review even though the URL begins with bookings. Explain which middleware checks the role and where the controller checks ownership.

### 4.3 Code readability and viva requirements

- Begin each hand-written source file that supports comments with a one-line English explanation of its purpose. Leave generated files and strict JSON untouched.
- Use descriptive function names such as createBooking, getSlots and updateBookingStatus. Use PascalCase for React components and models. Keep the same feature prefix across API, route and controller files.
- Keep unrelated logic in separate files and avoid deeper nesting. Keep HTTP requests in the API modules and rendering in React. Explain non-obvious logic such as duplicate slot handling with short comments about why it is needed.
- Create VIVA_GUIDE.md at the repository root during FF-101 after approval. Update it alongside PROGRESS.md whenever a feature, file, endpoint or function changes. Keep the guide in simple English.
- Give each implemented feature a short entry using the template below. Use clickable repository-relative paths and exact searchable function names. Omit irrelevant layers for UI-only sections. Mark unfinished features as planned. Never claim a file or test exists before verifying it.

#### VIVA_GUIDE.md entry template

1. **Feature and task ID** — What can the user do, and which role can do it?
2. **Open first** — Link the screen or component and name its event handler.
3. **Trace the request** — Show the API function, HTTP method and URL, route, middleware, controller, model and response. Identify what changes in MongoDB and what the UI displays.
4. **Rules and failure cases** — Explain one validation rule, one permission check where applicable and what the user sees if the operation fails.
5. **Live demonstration** — Give short steps, expected result and the relevant test ID or pending status.
6. **Viva practice** — Include two likely questions with short answers tied to the actual code.

### 4.4 MVC in one booking request

1. **View** — BookService.jsx calls createBooking in bookingApi.js, which sends a POST request to /api/bookings. React also renders the response. Express needs no template engine or separate views folder.
2. **Route and middleware** — bookingRoutes.js matches the request, checks the session and customer role, validates input and calls createBooking.
3. **Controller** — bookingController.js reads the customer ID from the session, looks up the approved worker, checks availability, gets the current fee and calls Booking.create. Return 201 or an appropriate error.
4. **Model** — Booking.js defines the Mongoose schema and unique slot index. MongoDB rejects a conflicting booking even when two requests arrive together. Map that conflict to 409.
5. **View update** — React shows the saved booking or asks the customer to select another slot after a conflict.

**Practice question 1. Why does the server read the fee again?** The browser can send an outdated or edited fee. The controller reads the current worker profile and saves the accepted fee with the booking.

**Practice question 2. What if two customers click Confirm together?** Both can see a free slot. The unique index lets only one request reserve it. The other receives 409 and can choose a new time.

Use one small route file and controller per feature. Use plain functions and async/await. Keep reusable authentication and error handling in middleware. Extract a small helper only when logic repeats. Skip service, repository, DTO and dependency injection layers. Keep the data constraints in sections 6–8. Simplify the code structure without weakening access controls or booking integrity.

Provide root commands npm install, npm run dev, npm run seed, npm test, npm run build and npm start. Document supported Node version, MongoDB startup, exact ports and how to run the built application. Configure Vite to proxy /api to Express during development. In production serve built client assets and route non-API page refreshes to the React entry point.

Keep PORT, MONGODB_URI, TEST_MONGODB_URI, JWT_SECRET, CLIENT_ORIGIN and demo credentials in server environment configuration. Commit an .env.example with placeholders only. Never expose server secrets through VITE_ variables. Fail clearly when required settings are missing.

## 5. Screens and responsibilities

| Route | Who | Required behavior |
|---|---|---|
| / | Everyone | Exactly H1–H7 in the approved order |
| /services | Everyone | Search by name or service, category, city, area, minimum rating, maximum fee, sort by rating or fee, reset filters |
| /workers/:id | Everyone | Photo, category, experience, service area, fee, bio, rating, reviews, availability and booking action |
| /login, /register | Guests | Email and password, role choice at registration, useful validation and return to the selected worker after login |
| /profile | Signed in | Edit own name and phone. Worker fields include bio, area, fee, experience and schedule |
| /book/:workerId | Customer | Choose date and open slot, enter address and issue, review fee and confirm once |
| /customer | Customer | Upcoming visits, status counts, recent activity and browse action |
| /customer/bookings | Customer | Active and past visits, cancel eligible visits, review completed visits |
| /worker | Worker | Approval state, availability toggle, requests, accepted schedule, history and completed visit fees |
| /admin | Admin | Totals, pending applications, approve or reject, directory of users and booking overview |
| /bookings/:id | Participants or admin | Booking details, status timeline and allowed actions only |

Every list needs loading, empty, error and retry states. Preserve directory filters in URL query parameters. Explain unavailable dates and failed submissions. Never show a success message until the server confirms the change. Redirect unauthorized visitors appropriately and provide a 404 page.

## 6. Database contract

Use ObjectId references and timestamps. Use the worker's User ID as workerId throughout the API. Return only allowlisted fields for each viewer.

| Collection | Key fields and constraints |
|---|---|
| users | name, normalized unique email, passwordHash, phone, role (customer, worker, admin), sessionVersion |
| categories | unique slug, name, iconKey, active. Seed the six categories from section 2 |
| workerProfiles | unique userId, categoryId, city, area, bio, experienceYears, visitFeePKR, imageKey, normalized photo and photoUpdatedAt, availableWeekdays, available, approval (pending, approved, rejected), rejectionReason |
| bookings | customerId, workerId, categoryId, scheduledAt, address, issue, feePKR, status, history of status/actor/time, slotHeld |
| reviews | unique bookingId, customerId, workerId, integer rating 1–5, plain-text comment |

- Index worker profiles for approval, category and location. Index bookings by customer and date, worker and date, and reviews by worker. Derive review averages and dashboard totals from stored records.
- Create a **unique partial index** on (workerId, scheduledAt) where slotHeld is true. Pending, awaiting_confirmation, accepted and active or completed visits keep the slot. Rejection, decline or cancellation releases it in the same update. Ensure indexes exist before accepting traffic. Convert duplicate slot errors to HTTP 409.
- Store time in UTC and display it using Asia/Karachi. Generate slots server-side. Snapshot the worker's category and visit fee at creation. A fee change must leave existing visits unchanged.
- Keep password hashes, session data, addresses and phone numbers out of public responses. An assigned worker sees the exact address and customer phone only after customer confirmation. Limit admin list responses to the fields needed for monitoring.

## 7. Booking state machine

| From | Action | Actor | To |
|---|---|---|---|
| New | Request a free future slot on a saved working day | Customer | pending |
| pending | Accept before start | Assigned approved worker | awaiting_confirmation |
| pending | Reject | Assigned worker | rejected |
| pending | Cancel before start | Booking owner | cancelled |
| awaiting_confirmation | Confirm before start | Booking owner | accepted (shown as Confirmed) |
| awaiting_confirmation | Decline before start | Booking owner | declined |
| accepted | Start at or after scheduled time | Assigned worker | in_progress |
| in_progress | Complete | Assigned worker | completed |

All other transitions are invalid. Use atomic conditional updates matching the actor, booking ID and permitted current status. Append history in the same operation. Return 409 for stale actions and refetch. Terminal states cannot be reopened. Display past pending requests as overdue and permit worker rejection. Display missed customer confirmations as expired. Preserve existing accepted visits as confirmed. The date picker lists saved working days, and the server returns available hours and validates the selected date again on submission. Turning off availability stops new requests and preserves existing appointments.

Only the booking customer can post one review after completion. Derive both participant IDs from the booking. Ratings update on the next profile fetch. Completed visit fees equal the sum of completed booking fee snapshots.

Customer and worker dashboards refresh visible booking statuses automatically and when returning to the tab. Separately from a public review, a booking owner can send one private complaint and one private suggestion for that booking. Administrators can read these submissions in their Feedback tab.

## 8. REST API contract

Base path /api. Use JSON with a data field on success, optional pagination metadata, and an error object with code, message and optional field errors on failure. Use 201 for creates, 200 or 204 for successful changes, 400 for malformed input, 401 for missing sessions, 403 for disallowed roles, 404 for missing or inaccessible private records and 409 for conflicts.

| Method and path | Access and behavior |
|---|---|
| GET /health | Report server and database readiness without credentials |
| POST /auth/register | Accept name, email, password and customer or worker role. Create pending worker profile when needed |
| POST /auth/login | Verify credentials, set cookie, return safe account fields |
| GET /auth/me, POST /auth/logout | Restore session or invalidate current session and clear cookie |
| PATCH /users/me | Update allowlisted personal fields only |
| GET /categories | List active categories |
| GET /workers | Approved directory. Support q, category, city, area, minRating, maxFee, sort, page and limit |
| GET /workers/:id | Approved profile with rating summary and paginated reviews |
| GET /workers/:id/slots?date=YYYY-MM-DD | Return free start times for the chosen local date |
| GET /worker/profile, PATCH /worker/profile | Own profile and availability. Exclude approval fields from writes |
| GET /worker/profile/photo, PUT /worker/profile/photo | Worker only. Read or replace their own profile photo. Upload raw JPEG, PNG, or WebP up to 5 MB |
| GET /workers/:id/photo | Serve the photo for a publicly visible worker |
| GET /admin/workers/:id/photo | Admin only. View a photo while reviewing an application |
| POST /bookings | Customer sends workerId, scheduledAt, address and issue. Revalidate slot, availability, approval and fee on the server |
| GET /bookings | Scope results by session role. Support status, page and limit |
| GET /bookings/:id | Participant or admin detail |
| PATCH /bookings/:id/status | Accept action from the transition table. Enforce ownership, time and current state |
| POST /bookings/:id/review | Customer submits rating and comment once |
| GET /dashboard | Role-specific counts and totals across all matching records |
| GET /admin/users, GET /admin/workers?approval=pending | Admin user list and approval queue |
| PATCH /admin/workers/:id/approval | Admin approves a complete profile or rejects with a reason |

A rejected worker can edit and resubmit through PATCH /worker/profile with a resubmit flag. The server changes rejected to pending. Public profiles exclude pending and rejected applicants.

Workers must upload a profile photo, choose a service category, enter a city, area and visit fee, and select at least one working day before saving work details, resubmitting or receiving approval. A blank fee differs from an explicitly entered zero. Standalone availability and personal-details updates remain separate. Existing listings and bookings stay intact.

**Access checks.** Read the current user on protected requests, compare sessionVersion and verify role and ownership on the server. Increment sessionVersion on logout to invalidate prior cookies for that account. Use SameSite cookies, Secure in production, origin checks on mutations, validation, bounded pagination and rate limits on login and registration. Reject unexpected privileged fields. Never store auth tokens in localStorage. Avoid logging sensitive request bodies.

## 9. Delivery plan and acceptance criteria

**Testing schedule.** During FF-101 through FF-305, perform a quick smoke check of the changed behavior only. Examples include starting Express, opening the new screen or submitting one valid booking. Fix visible failures immediately. Daily exit checks are brief walkthroughs. Record deferred acceptance checks as pending in PROGRESS.md and move on after owner approval. Leave unverified checkboxes open. Resume from the next unimplemented task, not from an already reviewed task awaiting final tests.

After feature completion, FF-401 through FF-405 cover formal testing and release. Run the full matrix, including permissions, integration, simultaneous bookings, responsive layouts, clean build and offline demo. Record results, fix defects, rerun affected checks and close pending items only when verified.

The dates are targets. If feedback is pending, keep the section open and revise the schedule. Do not bypass review to catch up.

### Wednesday, 23 December | Foundation and first working flow

- [x] **FF-101** Initialize PROGRESS.md and VIVA_GUIDE.md, audit existing work, choose reusable files and configure the simple MVC layout in section 4, workspaces, server, database and environment. Pass when both apps start and /api/health confirms database readiness.
- [x] **FF-102** Implement schemas, indexes and a repeatable development seed. Pass when running it twice creates no duplicate demo accounts or categories and leaves unrelated data alone.
- [x] **FF-103** Implement registration, session restoration, login, logout and route guards. Pass when all three roles reach their own dashboards and public admin registration fails.
- [x] **FF-104** Implement H1–H7 in order with a separate review after each section. Start with H1 only. Keep this task open until all seven approvals and link checks are recorded.
- [x] **FF-105** Connect one approved profile to the slot picker and booking endpoint. Pass when a customer can submit a pending visit and see it after refreshing.

**Exit check** Demonstrate one persisted booking from the homepage.

### Thursday, 24 December | Marketplace and booking lifecycle

- [x] **FF-201** Finish search, combined filters, sort, reset and empty results. Pass when a city, service and fee filter work together and survive refresh.
- [x] **FF-202** Finish worker profile editing and schedule controls. Pass when new availability changes the slot picker without deleting existing visits.
- [x] **FF-203** Finish booking validation and collision handling. Pass when two simultaneous requests for one slot produce one success and one conflict.
- [x] **FF-204** Build worker request actions, customer cancellation, history and timeline. Pass when each valid transition updates both dashboards after refresh and invalid actions fail through the API.
- [x] **FF-205** Complete customer and worker dashboards. Pass when counts and completed visit fees match the database.

**Exit check** Walk through one completed visit and a separate cancellation or rejection.

### Friday, 25 December | Administration, reviews and integration

- [x] **FF-301** Implement worker applications, admin decisions and resubmission. Pass when pending profiles are hidden, rejection shows the reason and approval makes a complete profile discoverable.
- [x] **FF-302** Implement admin booking monitoring, user list and summary counts. Pass when admin totals match seeded data and other roles receive 403.
- [x] **FF-303** Implement reviews and aggregate ratings. Pass when a customer can review a completed visit once and cannot review someone else's visit.
- [x] **FF-304** Finish responsive layouts, accessible controls and API feedback. Pass when the core journey works at all three target widths without placeholder buttons.
- [x] **FF-305** Finish wiring role-specific routes and ownership checks. Walk through one authorized request. Record cross-account and direct API checks for FF-401, including T03 and T10.

**Exit check** Freeze required features. Record unresolved defects before considering any optional work.

### Saturday, 26 December | Release and verification

- [x] **FF-401** Run the complete checklist below. T01–T11 passed in the API suite, T12, T13 and HQA passed in FF-402, and T14 passed in FF-403.
- [x] **FF-402** Compare approved desktop and mobile previews and verify direct page reloads, image fallbacks, loading states and keyboard use.
- [x] **FF-403** Verify clean installation, seed, production build and local production start from the README. Confirm core functionality in Chromium with external requests blocked and local MongoDB running.
- [ ] **FF-404** Check every VIVA_GUIDE.md link and function against the working code. Rehearse tracing login, booking and worker approval from screen to database. Prepare source, lockfile, environment example, README, API summary, schema diagram, screenshots and a short demo script. Exclude secrets, node_modules and database dumps.
- [ ] **FF-405** Back up the working release locally. If hosting is requested, verify the deployed login, booking and refresh flow separately. Keep the tested local copy.

**Exit check** Another student can start the project from the README and complete the demo without editing code.

## 10. Release test matrix

Automate API cases where practical. The API suite uses a fresh, generated database per run on local MongoDB and rejects URI overrides. Record expected and actual outcomes.

| ID | Scenario | Required result |
|---|---|---|
| T01 | Register twice with different casing of the same email | Second registration returns 409 |
| T02 | Wrong password, expired cookie and replay after logout | Private endpoints return 401 |
| T03 | Customer sends admin role, approval or another person's ID | No privilege or ownership change |
| T04 | Pending worker accessed by public URL or direct booking request | No profile exposure or new booking |
| T05 | Submit past, off-hour, unavailable or out-of-range time | Request rejected without a new record |
| T06 | Submit two concurrent requests for the same worker and hour | One booking persists |
| T07 | Cancel or reject, then rebook the future slot | Slot becomes available again |
| T08 | Change worker price after booking | Existing booking retains original fee |
| T09 | Try to complete a pending job or cancel an active visit | State and history stay unchanged |
| T10 | Second customer or unrelated worker reads or changes a private booking | Access denied and no private details leaked |
| T11 | Post early, duplicate, unauthorized or out-of-range review | No invalid review stored |
| T12 | Stop API during submission and retry after recovery | Visible error, no false confirmation, no duplicate visit |
| T13 | Reload a dashboard directly and navigate on a phone | Session restored, controls accessible, no overflow |
| T14 | Build, start and run the offline local demo | No missing assets or dependency on a hosted API |
| HQA | Inspect the homepage at 360, 768 and 1440 px | Exactly H1–H7 in order, no extra sections, all links work, placeholders are honest and each approval is recorded |

## 11. Seed data and final demonstration

For automated tests and a clearly labeled, isolated demo database only, seed one administrator, two customers, six approved workers across the six categories and one pending applicant. Use sample areas and test-only fees. Use isolated API tests for rating submissions. Do not seed invented testimonials or display test ratings as customer feedback. Generate dates relative to seed time. Include a separate accepted visit whose start time has already passed so the demonstration never requires a clock change. Store demo passwords in local environment variables and document the setup privately.

**Five-minute viva sequence**

1. Open the landing page and describe how the reference became a service marketplace. Search for a plumber and compare price and rating.
2. Sign in as a customer, choose a future slot, enter an issue and confirm. Refresh to show persistence.
3. Sign in as the assigned worker in a separate browser profile. Accept the request. Return to the customer view and refresh to show the change.
4. Use the seeded past-start accepted visit for the same customer and worker. Start it, complete it and leave a customer review. Explain why future jobs cannot start early.
5. Sign in as admin, approve the pending worker and show the updated public directory. Explain how server permissions and the unique slot index protect the workflow.

**Sunday rehearsal** Run the demo twice, prepare a short recording as backup and practice explaining React state, API requests, Express middleware, MongoDB references, approval checks and slot conflicts. Keep Monday for presentation.

## 12. Definition of done

The required scope is complete when FF-101 through FF-405 have evidence for all applicable checks, the test matrix passes, all seven homepage approvals are recorded, VIVA_GUIDE.md covers every implemented feature with verified file paths and the project runs locally from a clean checkout. Report any skipped checks, open defects and intentionally deferred features. Hand over the exact startup commands, tested environment, demo account setup and a short explanation of the main data flow.


## Appendix A. Copy-ready Codex starter prompt

```text
Read PROJECT_ROADMAP.md and inspect the attached reference screenshot before making changes. Build FixFlow, my MERN semester project, in plain JavaScript. Treat the roadmap as the source of truth for scope, task IDs, design and acceptance criteria.

First response only: inspect the repository and Git status without modifying anything. Summarize the project, reference design, proposed folders, required dependencies and phases. Identify the first unfinished task (FF-101 for a fresh project), explain its purpose and propose the steps. Do not write code, create files or install packages yet. Wait for my approval.

After approval, implement one task at a time in roadmap order. At FF-104, implement only one homepage section at a time, starting with H1. Show desktop and mobile previews when possible and wait for my explicit approval before moving on. Apply the same review process to later page sections. Never skip an approval to meet a deadline.

Follow the exact target tree in section 4.1. Keep the frontend organized by page, role and feature. Create files only as needed for approved tasks. Start every hand-written source file that supports comments with one short purpose comment. Use meaningful function names, consistent feature prefixes and brief comments for complex rules. Keep folders shallow and unrelated features separate.

Use simple MVC. React is the View. Express routes connect middleware to controller functions. Controllers use Mongoose models directly. Keep authorization, validation, password hashing, session handling, booking ownership and double-booking protection intact. Avoid extra architecture layers, TypeScript and unnecessary dependencies.

Follow the seven approved homepage sections in order. Match the reference's central website panel, minimal black, orange and white palette, curved hero image, clean typography and subtle motion. Ignore the Instagram interface. Use only authentic, properly licensed photographs. Never generate images with AI or use AI-generated stock. Record sources and use bracketed placeholders for missing content. Never invent reviews, ratings, prices, logos or statistics.

During development, run only quick checks relevant to the current change. Reserve the complete test matrix, integration, access-control, concurrency, responsive and production-build testing for the final testing phase. Fix failures and rerun affected checks. Never report untested work as passing.

Create PROGRESS.md and VIVA_GUIDE.md at the project root during FF-101 after approval. Update both with every task and keep the viva guide synchronized with actual code. Follow sections 4.2–4.4. For each feature, include clickable file paths, exact function names, the UI-to-database flow, validation and permissions, demo steps and two likely viva questions with short answers. For UI-only sections, show the component and parent page. Verify all links and functions before handover.

Explain each task in simple English for my viva. Tell me which file to open first and how to trace the feature. After each approved unit of work, summarize changed files, what works, checks performed, pending verification and the next task. Update PROGRESS.md and mark only verified roadmap items complete. Suggest a Git commit message. Wait for my feedback. Do not commit, push, deploy or overwrite unrelated work without my permission.
```
