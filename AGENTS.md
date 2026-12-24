# FixFlow — Coding Agent Instructions

This file defines the persistent rules for any coding agent working in `D:\Fix-Flow`. It applies across sessions without requiring prior conversation history.

## 1. Startup & Task Context

- Read [HANDOVER.md](HANDOVER.md) first for project context. Focus on the live state, active task, approvals, and relevant known issues. This section governs the startup workflow wherever older project notes repeat it. Follow the latest explicit owner instruction when planning notes conflict.
- Before editing, check `git status --short --branch` and `git log -1 --oneline` to identify the current branch and preserve existing work. Reuse context already gathered for the task unless the workspace or scope changes.
- Open only the relevant sections of [PROJECT_ROADMAP.md](PROJECT_ROADMAP.md) for scope and acceptance criteria, [UI_REDESIGN.md](UI_REDESIGN.md) for design phases and approvals, [PROGRESS.md](PROGRESS.md) for implementation history, and [VIVA_GUIDE.md](VIVA_GUIDE.md) for feature walkthroughs.
- Start with targeted searches for the affected files and their direct callers or dependencies. Avoid repeated repository-wide scans. Exclude `node_modules/`, `dist/`, `build/`, and unrelated reference files from searches.

## 2. Project Overview & Technology Stack

- **FixFlow** — *"Expert Help, Right at Home."* Local home-services marketplace for Pakistani households (Lahore sample data, PKR visit fees, `Asia/Karachi` display time, UTC storage).
- **Roles:** `customer`, `worker`, `admin` (enforced server-side on every protected endpoint).
- **Frontend (`client/`):** React, Vite, React Router, Tailwind CSS, Lucide React, Axios, local Fontsource fonts (`Archivo Variable`, `DM Sans Variable`, `Space Grotesk Variable`), GSAP (with ScrollTrigger), and Lenis.
- **Backend (`server/`):** Node.js 24.x (ES modules), Express, Mongoose, MongoDB (`fixflow` normal, `fixflow_demo` previews/viva, disposable `fixflow_test_…` databases for tests), `bcrypt`, HTTP-only JWT cookies.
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
- Make focused edits and reuse existing components, functions, and design tokens. Preserve existing behavior, code quality, input validation, server-side permissions, and data safeguards.
- Never install unnecessary packages.

## 4. Design Requirements & Reference Folder

- **Read-only visual reference:** `design-reference/frontend/` (git-ignored). Inspect only the files needed for the current design. **Never** copy its code directly, reuse its branding, mosque-related content, images, forms, authentication, or API endpoints, and do not run its scripts without review.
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
  2. Hero (`H2`)
  3. Popular Services (`H3`)
  4. Featured Professionals (`H4`)
  5. How It Works (`H5`)
  6. Become a Professional (`H6`)
  7. Footer (`H7`)
- **UI/UX skills:** For interface work, load only the installed skills relevant to the task. Use the applicable parts of the global design workflow and report any relevant skill that is unavailable.

## 5. Photography & Content Integrity Policy

- **Never generate images with AI** and never use AI-generated stock.
- Preserve existing owner-supplied and approved photographs, including the six local service photos. Ask before replacing any image.
- Record photographer, source URL, license, and attribution in `README.md` for every added photograph.
- Never fabricate reviews, ratings, prices, counts, logos, or contact details. Show real API values, `"New"` for unrated workers, or bracketed placeholders in dev previews.

## 6. Step-by-Step Approval Workflow

1. **One task or phase at a time.** Never start the next phase (e.g., `UI-04`) until the owner **explicitly approves** the current phase.
2. **Preserve existing work.** Never break backend APIs, authentication, role guards, routes, or already-approved sections during UI work.
3. **Preview and verify.** Run quick checks relevant to the change, such as a syntax check, targeted browser check, or build. For substantial UI changes, show the affected views in **Dark and Warm Cream** at `1440 px`, `768 px`, and `390 px`, and check for overflow at `360 px`. For small changes, capture only useful or requested previews. Reuse previews and check results that still apply. Reserve comprehensive testing for the final QA phase with explicit owner approval.
4. **Request explicit approval** before advancing to the next task or phase. Keep progress updates and the final report concise. Include changed files, relevant previews, checks performed, pending verification, and a suggested commit message for implementation work.

## 7. Git, Secrets & Database Safety Rules

- **Never commit, push, reset, clean, switch branches, or deploy** without explicit owner permission.
- **Never store, print, log, or commit secrets**, passwords, JWT keys, cookies, connection strings, or database dumps. `server/.env` is strictly local and git-ignored.
- **Databases:**
  - `fixflow` — normal local development.
  - `fixflow_demo` — preferred preview and university viva database (`npm.cmd run dev:demo`). Never delete, wipe, or overwrite existing records.
  - The API suite uses a disposable `fixflow_test_…` database on local MongoDB and rejects URI overrides. Run it with explicit final QA approval.
- **Servers:** On Windows, check if port `5174` / `5019` is already running before starting a duplicate `dev:demo` process.

## 8. Incremental Documentation

At each meaningful implementation milestone, update only the affected entries, including when work is partial, interrupted, or blocked. Honor explicit limits on which files the owner wants edited.

- Keep [HANDOVER.md](HANDOVER.md) current when project state changes, including the branch, active and completed tasks, pending approval, uncommitted work, next step, relevant decisions and issues, paths, and startup commands.
- Update [UI_REDESIGN.md](UI_REDESIGN.md) when phase status, previews, or approvals change. Track previews and explicit visual approval separately.
- Log the task ID, changed files, relevant checks and results, and remaining issues in [PROGRESS.md](PROGRESS.md).
- Sync [VIVA_GUIDE.md](VIVA_GUIDE.md) when a walkthrough changes. Include the first file to open, exact function names, flow, validation and permissions, demo steps, and two likely viva questions.

Never mark an item approved until the owner explicitly approves it, and never report untested work as passing.
