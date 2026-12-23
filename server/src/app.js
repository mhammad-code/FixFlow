// Configure Express and expose public API readiness without credentials.
import express from 'express'
import { isDatabaseReady } from './config/db.js'

const app = express()

function getHealth(req, res) {
  res.set('Cache-Control', 'no-store')
  if (!isDatabaseReady()) {
    return res.status(503).json({
      error: { code: 'DATABASE_NOT_READY', message: 'API running. Database unavailable.' },
    })
  }
  res.json({ data: { server: 'running', database: 'ready' } })
}

app.get('/api/health', getHealth)

export default app
