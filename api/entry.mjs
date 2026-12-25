// Serve FixFlow's Express API from a Vercel Function with a reusable MongoDB connection.
import app from '../server/src/app.js'
import { connectDatabase } from '../server/src/config/db.js'

let databaseConnection

export default async function handler(req, res) {
  const requestUrl = new URL(req.url, 'http://localhost')
  if (requestUrl.pathname === '/api/entry') {
    // Vercel may pass the rewrite destination instead of the original API URL.
    const path = requestUrl.searchParams.get('__fixflow_path')
    if (!path || !/^[\w-]+(?:\/[\w-]+)*\/?$/.test(path)) {
      res.writeHead(404, { 'Cache-Control': 'no-store', 'Content-Type': 'application/json' })
      return res.end(JSON.stringify({ error: { code: 'NOT_FOUND', message: 'API route not found.' } }))
    }
    requestUrl.pathname = `/api/${path}`
    requestUrl.searchParams.delete('__fixflow_path')
    req.url = requestUrl.pathname + requestUrl.search
  }

  const configuredOrigin = process.env.CLIENT_ORIGIN
  const origin = configuredOrigin ? URL.parse(configuredOrigin) : null
  if (origin?.protocol !== 'https:' || origin.origin !== configuredOrigin ||
      (process.env.JWT_SECRET?.trim().length ?? 0) < 32) {
    console.error('Configure the FixFlow HTTPS origin and session secret in Vercel.')
    res.writeHead(503, { 'Cache-Control': 'no-store', 'Content-Type': 'application/json' })
    return res.end(JSON.stringify({
      error: { code: 'SERVICE_NOT_CONFIGURED', message: 'Service unavailable. Please retry.' },
    }))
  }

  // Concurrent cold-start requests share the same connection and index initialization.
  databaseConnection ??= connectDatabase(process.env.MONGODB_URI).catch(error => {
    databaseConnection = undefined
    throw error
  })
  try {
    await databaseConnection
  } catch (error) {
    console.error('FixFlow could not initialize the database connection.', {
      name: error.name,
      code: typeof error.code === 'number' ? error.code : undefined,
    })
    res.writeHead(503, { 'Cache-Control': 'no-store', 'Content-Type': 'application/json' })
    return res.end(JSON.stringify({
      error: { code: 'DATABASE_NOT_READY', message: 'Database unavailable. Please retry.' },
    }))
  }

  return app(req, res)
}
