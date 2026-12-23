# FixFlow — Coding Agent Instructions

This file defines the persistent rules for any coding agent working in `D:\Fix-Flow`. It applies across sessions without requiring prior conversation history.

## 1. Mandatory Startup Reading Order

Before editing any file or answering implementation questions, read these files in order:

1. [AGENTS.md](AGENTS.md) *(this file)*
2. [HANDOVER.md](HANDOVER.md) *(exact live state, active phase, approvals, known issues)*
3. [UI_REDESIGN.md](UI_REDESIGN.md) *(15-phase visual redesign tracker and previews)*
4. [PROJECT_ROADMAP.md](PROJECT_ROADMAP.md) *(scope, architecture, API contracts, release matrix)*
5. [PROGRESS.md](PROGRESS.md) *(chronological implementation and check log)*
6. [VIVA_GUIDE.md](VIVA_GUIDE.md) *(plain-English code walkthrough for the university viva)*

Also inspect `git status --short --branch` and `git log -1 --oneline`. Prefer the latest explicit owner instruction when older planning notes conflict.

## 2. Project Overview & Technology Stack

- **FixFlow** — *"Expert Help, Right at Home."* Local home-services marketplace for Pakistani households (Lahore sample data, PKR visit fees, `Asia/Karachi` display time, UTC storage).
- **Roles:** `customer`, `worker`, `admin` (enforced server-side on every protected endpoint).
- **Frontend (`client/`):** React, Vite, React Router, Tailwind CSS, Lucide React, Axios, local Fontsource fonts (`Archivo Variable`, `DM Sans Variable`, `Space Grotesk Variable`), GSAP (with ScrollTrigger), and Lenis.
- **Backend (`server/`):** Node.js 24.x (ES modules), Express, Mongoose, MongoDB (`fixflow` normal, `fixflow_demo` previews/viva, `fixflow_test` isolated tests), `bcrypt`, HTTP-only JWT cookies.
- **Workspaces:** Root `package.json` manages `client` and `server`.

## 3. Architecture & Beginner-Friendly Coding Conventions

- Use **plain JavaScript / JSX** everywhere. **Never use TypeScript.**
- Keep a **simple, shallow MVC architecture**:
  - React components = View (`client/src/pages/`, `client/src/components/`).
  - Client API helpers = `client/src/api/` using `http.js` (never put raw `axios`/`fetch` directly in pages).
  - Express routes = `server/src/routes/` connecting middleware to controller functions.
  - Controllers = `server/src/controllers/` calling Mongoose models directly (no service/repository/DTO layers).
  - Models = `server/src/models/`.
- Begin hand-written source files that support comments with a **one-line English purpose comment**.
- Use clear, descriptive names (`createBooking`, `getSlots`, `updateBookingStatus`, PascalCase for components and models).
- Explain non-obvious logic (e.g., partial unique slot index, atomic state transitions, origin checks) with brief comments.
- Keep code simple, readable, and easy for a student to trace during a viva.
- Never install unnecessary packages.

## 4. Design Requirements & Reference Folder

- **Read-only visual reference:** `design-reference/frontend/` (git-ignored). Inspect it for layout, motion, typography, and color mood. **Never** copy its code directly, reuse its branding, mosque-related content, images, forms, authentication, or API endpoints, and do not run its scripts without review.
- **Typography:**
  - Display / headings / nav pills: `Archivo Variable` (condensed uppercase for display/hero, wider for section headings/nav).
  - Body / inputs: `DM Sans Variable`.
  - Logo wordmark: `Space Grotesk Variable`.
- **Dual Theme (Dark & Warm Cream) — Mandatory on ALL pages:**
  - Managed via `index.html` pre-paint script, `ThemeContext.jsx`, and `ThemeToggle.jsx` (`localStorage` key `fixflow-theme`, system preference fallback).
  - Palette tokens live in `client/src/index.css` on `:root` (dark ink `#141110`, cream text `#FAF3E4`, orange `#EF4A23`) and `:root[data-theme="cream"]` (cream `#FAF3E4`, ink `#141110`, orange `#EF4A23`).
  - Use CSS variables only — never hardcode hex/rgb/hsl colors in component styles. Maintain WCAG AA contrast and `prefers-reduced-motion` support.
- **Approved homepage order (7 sections):**
  1. Navbar (`H1`)
  2. Hero + Service Marquee (`H2`)
  3. Popular Services (`H3`)
  4. Featured Professionals (`H4`)
  5. How It Works (`H5`)
  6. Become a Professional (`H6`)
  7. Footer (`H7`)
- **UI/UX skills:** Apply relevant installed UI/UX skills when designing, reviewing, or refining interfaces.

## 5. Photography & Content Integrity Policy

- **Never generate images with AI** and never use AI-generated stock.
- Preserve existing owner-supplied photographs (including the Faisalabad workshop hero photo `aa-dil-faisalabad-2598290.jpg` and the six local service photos). Ask before replacing any image.
- Record photographer, source URL, license, and attribution in `README.md` for every added photograph.
- Never fabricate reviews, ratings, prices, counts, logos, or contact details. Show real API values, `"New"` for unrated workers, or bracketed placeholders in dev previews.

## 6. Step-by-Step Approval Workflow

1. **One task or phase at a time.** Never start the next phase (e.g., `UI-04`) until the owner **explicitly approves** the current phase.
2. **Preserve existing work.** Never break backend APIs, authentication, role guards, routes, or already-approved sections during UI work.
3. **Preview & verify:**
   - During development/redesign, run only quick relevant checks (e.g., `npm run build`, syntax checks, targeted browser previews).
   - Provide **Dark and Warm Cream** screenshots at desktop (`1440 px`), tablet (`768 px`), and mobile (`390 px`), plus a narrow-width overflow check (`360 px`).
   - Reserve comprehensive backend/matrix testing for explicit final QA approval.
4. **Stop and ask for explicit approval** after presenting changes, previews, checks run, pending verification, and a suggested Git commit message.

## 7. Git, Secrets & Database Safety Rules

- **Never commit, push, reset, clean, switch branches, or deploy** without explicit owner permission.
- **Never store, print, log, or commit secrets**, passwords, JWT keys, cookies, connection strings, or database dumps. `server/.env` is strictly local and git-ignored.
- **Databases:**
  - `fixflow` — normal local development.
  - `fixflow_demo` — preferred preview and university viva database (`npm.cmd run dev:demo`). Never delete, wipe, or overwrite existing records.
  - `fixflow_test` — isolated automated testing only. **Do not run** `server/tests/api.test.mjs` until approved and hardened beyond a URI-suffix check (see `HANDOVER.md`).
- **Servers:** On Windows, check if port `5174` / `5019` is already running before starting a duplicate `dev:demo` process.

## 8. Mandatory Documentation Maintenance

Update these files after **every task or meaningful milestone** (including partial, interrupted, or blocked work):

- **[HANDOVER.md](HANDOVER.md):** Always keep the live state accurate — date, branch, last completed task, active task, pending approval, partial/uncommitted changes, exact next task, recent design decisions, known bugs, important file paths, and startup commands.
- **[UI_REDESIGN.md](UI_REDESIGN.md):** Track phase checkboxes and preview screenshot links separately from explicit visual approvals.
- **[PROGRESS.md](PROGRESS.md):** Append concise task ID, changed files, checks run, results, and remaining issues.
- **[VIVA_GUIDE.md](VIVA_GUIDE.md):** Keep plain-English walkthroughs (first file to open, exact function names, flow, validation/permissions, demo steps, and two likely viva questions) synced with actual code.

Never mark an item approved until the owner explicitly approves it, and never report untested work as passing.
