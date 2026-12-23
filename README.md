# FixFlow

FixFlow is a home service booking project built with React, Express and MongoDB. FF-101 currently provides a minimal React screen and an API readiness endpoint.

## Local development

Use Node.js 24 and npm from the project root.

1. Run `npm install` to install both workspaces.
2. On a fresh checkout, copy [server/.env.example](server/.env.example) to `server/.env` if the local file is missing. Keep private settings out of Git. Authentication and demo passwords are reserved for later tasks.
3. For a normal start, run the local MongoDB service on port 27017 and leave `SKIP_DB=false`. If registered as a Windows service named MongoDB, start it from Services or run `Start-Service MongoDB` in an administrator PowerShell. The default database is `fixflow`.
4. During installation only, set `SKIP_DB=true` to start without any database connection. Restart the development command after changing the environment file.
5. Run `npm run dev` and open [FixFlow](http://127.0.0.1:5173). Stop both processes with Ctrl+C.

Vite forwards requests under `/api` to Express on port 5000. Compare [direct health](http://127.0.0.1:5000/api/health) and [proxied health](http://127.0.0.1:5173/api/health). Both should return HTTP 503 with `DATABASE_NOT_READY` in skip mode. A connected API should return HTTP 200 with database status `ready`. A failed initial connection stops normal startup.

See [progress](PROGRESS.md) for actual checks and [the viva guide](VIVA_GUIDE.md) for the code trace. Seed, testing and full production startup instructions will follow their implementation.
