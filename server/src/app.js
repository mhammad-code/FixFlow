// Configure Express and expose public API readiness without credentials.
import express from 'express'
import { isDatabaseReady } from './config/db.js'

import cookieParser from 'cookie-parser'
import workerRoutes from './routes/workerRoutes.js'
import categoryRoutes from './routes/categoryRoutes.js'
import dashboardRoutes from './routes/dashboardRoutes.js'
import bookingRoutes from './routes/bookingRoutes.js'
import authRoutes from './routes/authRoutes.js'
import { checkOrigin } from './middleware/validationMiddleware.js'
import { handleError } from './middleware/errorMiddleware.js'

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

app.use('/api', checkOrigin, express.json({ limit: '16kb' }), cookieParser())
app.use('/api/workers', workerRoutes)
app.use('/api/categories', categoryRoutes)
app.use('/api/auth', authRoutes)
app.use('/api/dashboard', dashboardRoutes)
app.use('/api/bookings', bookingRoutes)
app.use(handleError)

export default app
