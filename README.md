# FixFlow

FixFlow is a home service booking marketplace built with React, Express and MongoDB. Customers book visits, workers manage service profiles and appointments, and administrators review worker applications.

## Local development

Use Node.js 24 and npm from the project root.

1. Run `npm ci` to install both workspaces from the lockfile.
2. On a fresh checkout, copy [server/.env.example](server/.env.example) to `server/.env` if the local file is missing. Keep private settings out of Git. Set demo passwords before running the seed. Generate a private JWT_SECRET with at least 32 random characters and store it in server/.env. Keep CLIENT_ORIGIN=http://127.0.0.1:5173 and use this exact host in the browser.
3. For a normal start, run the local MongoDB service on port 27017 and leave `SKIP_DB=false`. If registered as a Windows service named MongoDB, start it from Services or run `Start-Service MongoDB` in an administrator PowerShell. The default database is `fixflow`.
4. During installation only, set `SKIP_DB=true` to start without any database connection. Restart the development command after changing the environment file.
5. Run `npm run dev` and open [FixFlow](http://127.0.0.1:5173). Stop both processes with Ctrl+C.

Vite forwards requests under `/api` to Express on port 5000. Compare [direct health](http://127.0.0.1:5000/api/health) and [proxied health](http://127.0.0.1:5173/api/health). Both should return HTTP 503 with `DATABASE_NOT_READY` in skip mode. A connected API should return HTTP 200 with database status `ready`. A failed initial connection stops normal startup.

See [progress](PROGRESS.md) for verification and [the viva guide](VIVA_GUIDE.md) for the code trace.

## Local production build

From the project root in PowerShell, start local MongoDB and configure `server/.env` with your private JWT secret, database URI, `PORT=5000` and `CLIENT_ORIGIN=http://127.0.0.1:5000`. Stop any development server already using port 5000.

```powershell
npm.cmd ci
npm.cmd run build
$env:NODE_ENV = 'production'
npm.cmd start
```

Open [FixFlow](http://127.0.0.1:5000/) in Chromium or Edge for the loopback smoke test. Express serves both React and the API at this origin. For non-loopback access, serve the application over HTTPS and configure `CLIENT_ORIGIN` to match. Production session cookies use `Secure`.

When a trusted reverse proxy terminates HTTPS, set `TRUSTED_PROXY` to its known address or subnet and configure it to replace forwarded headers. Keep the Express port private. Leave this setting blank for direct access. Verify HSTS, production cookies, and the origin guard on the real domain. The built-in rate-limit counters are per process. Use shared counters or gateway limits if running multiple instances.

For an offline viva with seeded accounts, run `npm.cmd run seed` once during setup and use `npm.cmd run dev:demo` with local MongoDB. Open the demo at port 5174. After setup, the demo uses local assets and MongoDB. To run a production build with demo data, set `MONGODB_URI` for that process to the same local URI as `DEMO_MONGODB_URI` and sign in with a seeded account.

## Hosted staging on Vercel with MongoDB Atlas

1. Import the GitHub repository into a Vercel Hobby project after the Vercel configuration is pushed. Use the `redesign/fixflow-ui` branch as the production branch for this staging project. Leave the root at the repository root and use Node 24. [vercel.json](vercel.json) controls the install, build and output settings.
2. In the Vercel project's environment settings, set `MONGODB_URI` to the Atlas `fixflow_staging` connection string and `JWT_SECRET` to a new random secret of at least 32 characters. Set `CLIENT_ORIGIN` to the exact stable HTTPS project URL with no trailing slash. Update it and redeploy if Vercel assigns a different URL. Keep bootstrap credentials out of Vercel.
3. Review Atlas network access before testing connectivity. Vercel's default outbound addresses are dynamic. If the Atlas network policy requires fixed addresses, use a host with approved fixed egress. [Vercel outbound IP documentation](https://vercel.com/docs/networking/static-ips)
4. From a trusted workstation, run the existing deployment bootstrap described below to populate the service categories and create the first admin. Verify `/api/health`, refresh a React route, sign in on the canonical domain, and check worker photo upload and the booking flow. The photo picker accepts up to 4 MiB to stay inside Vercel's 4.5 MB request limit. Vercel rate counters are process-local, so verify relevant edge quotas before a public release.

### Brevo account emails

Verify a sender in Brevo and add `BREVO_API_KEY` and `BREVO_SENDER_EMAIL` to the Vercel Production environment, then redeploy. Keep the API key in server settings. `CLIENT_ORIGIN` supplies the HTTPS base URL in the emails. Without both Brevo settings, the existing signup flow remains available and sends no account email.

Test with a new staging customer. Signup sends a verification link. Open it and enter the signup password, then sign in. Next, use **Forgot password?** to request a reset link. Confirm that a used link fails and that the old password and sessions stop working. Existing accounts retain their current sign-in behavior. Worker verification still requires a separate admin approval before public listing. [Brevo transactional email reference](https://developers.brevo.com/reference/send-transac-email)

## Hosted deployment on Render with MongoDB Atlas

**Staging candidate:** select `redesign/fixflow-ui` at commit `5153f0d`, which includes the admin booking filters and deployment security fixes. Select `main` for a live release only after the staged changes are present there. [Local release checks](PROGRESS.md#deployment-candidate-5150245)

1. Create a staging database and a separate live database. Create database users scoped to the corresponding databases, allow the hosting service's outbound network access, and use the Atlas connection string with the database name in its path.
2. Run the bootstrap once per database from a trusted machine with access to Atlas. Put `NODE_ENV=production`, `MONGODB_URI`, `BOOTSTRAP_DB_NAME`, `BOOTSTRAP_ADMIN_EMAIL` and `BOOTSTRAP_ADMIN_PASSWORD` in a private, Git-ignored `server/.env.bootstrap` file. The database name must match the URI path. Use a unique admin password of at least 16 characters and at most 72 bytes. From the repo root, run `npm run bootstrap:deployment`. The command adds missing categories and creates the first admin while preserving existing accounts and category settings. Keep the credentials in a password manager and remove the temporary env file afterward.
3. Create a Render Node Web Service from the staging branch above. Leave Root Directory at the repository root, select Node 24, use `npm ci --include=dev && npm run build` as the build command, `npm start` as the start command, and `/api/health` as the health-check path. Add the service's outbound IP ranges from Render **Connect → Outbound** to the Atlas IP access list before verifying health.
4. In the Render service environment, configure `NODE_ENV=production`, `BIND_HOST=0.0.0.0`, `MONGODB_URI`, a unique `JWT_SECRET` of at least 32 random characters, and `CLIENT_ORIGIN` as the exact HTTPS site origin with no trailing slash. Use the `PORT` supplied by Render. Keep the bootstrap variables out of the running service. Review the actual reverse proxy before setting `TRUSTED_PROXY`.
5. Verify staging login, logout revocation, all roles, directory paging, worker approval, booking and review flows, and direct route reloads. Verify HTTP to HTTPS redirects, private no-store responses, proxy rate-limit behavior, alerts and restore from a backup. Confirm service photo rights before the site launch. Load-test the hosted service before scaling beyond one instance, and plan shared quota storage or gateway limits for multiple instances.
6. Add the custom domain in Render, point its DNS at the records Render supplies, and verify HTTPS. Update `CLIENT_ORIGIN` to the canonical HTTPS domain and repeat login, booking and refresh checks there. Record the deployed commit and keep the prior working release available for rollback.
7. Onboard six to eight workers through registration, profile setup and admin approval. For a live directory, use consenting workers with their own display names, photos, locations, service categories, PKR visit fees and working days. Use clearly labeled fictional profiles only in staging and keep staged bookings and reviews out of the live database.

[Render web services](https://render.com/docs/web-services) · [Render custom domains](https://render.com/docs/custom-domains) · [Atlas connectivity](https://www.mongodb.com/docs/atlas/connect-to-database-deployment/)

## Local demo data

The normal application uses `fixflow`. The seed writes only to `mongodb://127.0.0.1:27017/fixflow_demo`. For the API suite, run `npm.cmd test` with local MongoDB running and `TEST_MONGODB_URI` unset. Each run creates and removes its own temporary `fixflow_test_…` database.

1. Set `DEMO_MONGODB_URI` as shown in [server/.env.example](server/.env.example). Set three private random role passwords in `server/.env` using the `DEMO_*_PASSWORD` keys. Keep each within bcrypt's 72-byte limit. Never commit this file.
2. Start local MongoDB and run `npm run seed` from the root. Repeat runs add missing records and preserve existing accounts, passwords and booking history.
3. Inspect `fixflow_demo` in Compass. The accepted plumbing visit links `customer1@fixflow.example` and `plumbing@fixflow.example`. All names, areas, fees and booking details are demonstration fixtures. There are no seeded reviews.
4. Run `npm run dev:demo` from the root. Look for `Demo mode: fixflow_demo`. Use [demo login](http://127.0.0.1:5174/login) with a seeded email and its role password from your private server/.env. The admin email is admin@fixflow.example. Keep credentials out of commits and screenshots.
5. The demo uses ports 5174 and 5019 with a separate Vite cache, cookie and JWT audience. Stop it with Ctrl+C. The normal app uses [normal login](http://127.0.0.1:5173/login) and port 5000. Both commands can run together. Neither changes the saved database URI.

## Homepage photography

The homepage hero, desktop auth panel and public footer use **Lisa Fotios**'s photograph of a tradesperson drilling an interior wall. The local [landscape WebP](client/src/assets/images/hero-home-repair-15406536.webp) and [portrait crop](client/src/assets/images/hero-home-repair-15406536-mobile.webp) derive from that photograph. [Original photograph](https://www.pexels.com/photo/man-drilling-wall-in-house-15406536/) · [Pexels License](https://www.pexels.com/license/).

The previous [modern home photograph](client/src/assets/images/modern-home-29120629.jpg) remains in the project assets, credited to **DARKMODE CINEMA**. [Original photograph](https://www.pexels.com/photo/modern-minimalist-open-concept-living-space-29120629/) · [Pexels License](https://www.pexels.com/license/).

The earlier [Faisalabad workshop photo](client/src/assets/images/aa-dil-faisalabad-2598290.jpg) remains in the project assets. It is credited to [Aa Dil on Pexels](https://www.pexels.com/photo/two-men-standing-inside-workshop-2598290/) under the same license.

### Previous hero

Owner-supplied original file `ryno-marais-dQyi9-yObiM-unsplash.jpg` (4928 x 3264). The filename credits Ryno Marais, [Unsplash photo dQyi9-yObiM](https://unsplash.com/photos/dQyi9-yObiM). [Unsplash license](https://unsplash.com/license). Attribution comes from the supplied filename. The source page and licensing were not independently verified for this revision.

The previous hero used a local [984px WebP](client/src/assets/images/ryno-marais-dQyi9-yObiM-984.webp) or [1968px WebP](client/src/assets/images/ryno-marais-dQyi9-yObiM-1968.webp). Both were resized and encoded directly from the same photo without filters or generated content. CSS controls framing.

### Popular Services preview photos

The project owner supplied images.zip. The six files from its images folder are stored unchanged as service-*.jpg under client/src/assets/images. The original names are electrician.jpg, plumber.jfif, ac-repair.jfif, carpenter.jfif, painter.jfif and cleaning.jfif. The painter image carries a Vecteezy watermark. Source attribution, licensing and non-AI provenance remain unverified. Confirm rights before publication.
