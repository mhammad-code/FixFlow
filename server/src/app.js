// Configure Express and expose public API readiness without credentials.
import express from 'express'
import { isDatabaseReady } from './config/db.js'

import cookieParser from 'cookie-parser'
import workerRoutes from './routes/workerRoutes.js'
import userRoutes from './routes/userRoutes.js'
import categoryRoutes from './routes/categoryRoutes.js'
import dashboardRoutes from './routes/dashboardRoutes.js'
import bookingRoutes from './routes/bookingRoutes.js'
import reviewRoutes from './routes/reviewRoutes.js'
import adminRoutes from './routes/adminRoutes.js'
import authRoutes from './routes/authRoutes.js'
import { requireAuth } from './middleware/authMiddleware.js'
import { requireRole } from './middleware/roleMiddleware.js'
import { getOwnWorkerProfile, updateWorkerProfile } from './controllers/workerController.js'
import { getOwnWorkerPhoto, uploadWorkerPhoto } from './controllers/workerPhotoController.js'
import { checkOrigin } from './middleware/validationMiddleware.js'
import { handleError } from './middleware/errorMiddleware.js'
import { limitRequests, setBrowserSecurityHeaders } from './middleware/securityMiddleware.js'

const app = express()
app.disable('x-powered-by')
const trustedProxy = process.env.NODE_ENV === 'production' && process.env.TRUSTED_PROXY?.trim()
if (trustedProxy) app.set('trust proxy', trustedProxy)
app.use(setBrowserSecurityHeaders)
app.use('/api', (_req, res, next) => {
  res.set('Cache-Control', 'no-store')
  next()
})

const limitWorkerPhotos = limitRequests('worker_photo', 8, 15 * 60 * 1000,
  'Too many photo uploads. Please try again in 15 minutes.', true)

async function getHealth(req, res) {
  if (!(await isDatabaseReady())) {
    return res.status(503).json({
      error: { code: 'DATABASE_NOT_READY', message: 'API running. Database unavailable.' },
    })
  }
  res.json({ data: { server: 'running', database: 'ready' } })
}

app.get('/api/health', getHealth)

app.use('/api', checkOrigin, express.json({ limit: '16kb' }), cookieParser())
app.use('/api/workers', workerRoutes)
app.get('/api/worker/profile', requireAuth, requireRole('worker'), getOwnWorkerProfile)
app.patch('/api/worker/profile', requireAuth, requireRole('worker'), updateWorkerProfile)
app.get('/api/worker/profile/photo', requireAuth, requireRole('worker'), getOwnWorkerPhoto)
app.put('/api/worker/profile/photo', requireAuth, requireRole('worker'),
  limitWorkerPhotos, express.raw({ type: ['image/jpeg', 'image/png', 'image/webp'], limit: '4mb', inflate: false }),
  uploadWorkerPhoto)
app.use('/api/users', userRoutes)
app.use('/api/categories', categoryRoutes)
app.use('/api/auth', authRoutes)
app.use('/api/dashboard', dashboardRoutes)
app.use('/api/bookings', bookingRoutes)
app.use('/api/bookings', reviewRoutes)
app.use('/api/admin', adminRoutes)
app.use(handleError)

export default app
