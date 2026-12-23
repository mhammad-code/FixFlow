# FixFlow

FixFlow is a home service booking project built with React, Express and MongoDB. The app has a minimal React screen, an API readiness endpoint and five MongoDB models.

## Local development

Use Node.js 24 and npm from the project root.

1. Run `npm install` to install both workspaces.
2. On a fresh checkout, copy [server/.env.example](server/.env.example) to `server/.env` if the local file is missing. Keep private settings out of Git. Set demo passwords before running the seed. Generate a private JWT_SECRET with at least 32 random characters and store it in server/.env. Keep CLIENT_ORIGIN=http://127.0.0.1:5173 and use this exact host in the browser.
3. For a normal start, run the local MongoDB service on port 27017 and leave `SKIP_DB=false`. If registered as a Windows service named MongoDB, start it from Services or run `Start-Service MongoDB` in an administrator PowerShell. The default database is `fixflow`.
4. During installation only, set `SKIP_DB=true` to start without any database connection. Restart the development command after changing the environment file.
5. Run `npm run dev` and open [FixFlow](http://127.0.0.1:5173). Stop both processes with Ctrl+C.

Vite forwards requests under `/api` to Express on port 5000. Compare [direct health](http://127.0.0.1:5000/api/health) and [proxied health](http://127.0.0.1:5173/api/health). Both should return HTTP 503 with `DATABASE_NOT_READY` in skip mode. A connected API should return HTTP 200 with database status `ready`. A failed initial connection stops normal startup.

See [progress](PROGRESS.md) for actual checks and [the viva guide](VIVA_GUIDE.md) for the code trace. Testing and production instructions will follow their implementation.

## Local demo data

The normal application uses `fixflow`. The seed writes only to `mongodb://127.0.0.1:27017/fixflow_demo`. Keep the separate `fixflow_test` database for later automated tests.

1. Set `DEMO_MONGODB_URI` as shown in [server/.env.example](server/.env.example). Set three private random role passwords in `server/.env` using the `DEMO_*_PASSWORD` keys. Keep each within bcrypt's 72-byte limit. Never commit this file.
2. Start local MongoDB and run `npm run seed` from the root. Repeat runs add missing records and preserve existing accounts, passwords and booking history.
3. Inspect `fixflow_demo` in Compass. The accepted plumbing visit links `customer1@fixflow.example` and `plumbing@fixflow.example`. All names, areas, fees and booking details are demonstration fixtures. There are no seeded reviews.
4. Run `npm run dev:demo` from the root. Look for `Demo mode: fixflow_demo`. Use [demo login](http://127.0.0.1:5174/login) with a seeded email and its role password from your private server/.env. The admin email is admin@fixflow.example. Keep credentials out of commits and screenshots.
5. The demo uses ports 5174 and 5019 with a separate Vite cache, cookie and JWT audience. Stop it with Ctrl+C. The normal app uses [normal login](http://127.0.0.1:5173/login) and port 5000. Both commands can run together. Neither changes the saved database URI.

## Homepage photography

The hero and public footer use a local [modern home photograph](client/src/assets/images/modern-home-29120629.jpg), credited to **DARKMODE CINEMA**. [Original photograph](https://www.pexels.com/photo/modern-minimalist-open-concept-living-space-29120629/) · [Pexels License](https://www.pexels.com/license/).

The earlier [Faisalabad workshop photo](client/src/assets/images/aa-dil-faisalabad-2598290.jpg) remains in the project assets. It is credited to [Aa Dil on Pexels](https://www.pexels.com/photo/two-men-standing-inside-workshop-2598290/) under the same license.

### Previous hero

Owner-supplied original file `ryno-marais-dQyi9-yObiM-unsplash.jpg` (4928 x 3264). The filename credits Ryno Marais, [Unsplash photo dQyi9-yObiM](https://unsplash.com/photos/dQyi9-yObiM). [Unsplash license](https://unsplash.com/license). Attribution comes from the supplied filename. The source page and licensing were not independently verified for this revision.

The previous hero used a local [984px WebP](client/src/assets/images/ryno-marais-dQyi9-yObiM-984.webp) or [1968px WebP](client/src/assets/images/ryno-marais-dQyi9-yObiM-1968.webp). Both were resized and encoded directly from the same photo without filters or generated content. CSS controls framing.

### Popular Services preview photos

The project owner supplied images.zip. The six files from its images folder are stored unchanged as service-*.jpg under client/src/assets/images. The original names are electrician.jpg, plumber.jfif, ac-repair.jfif, carpenter.jfif, painter.jfif and cleaning.jfif. The painter image carries a Vecteezy watermark. Source attribution, licensing and non-AI provenance remain unverified. Confirm rights before publication.
