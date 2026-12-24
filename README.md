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
