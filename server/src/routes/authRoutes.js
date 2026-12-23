// Connect account requests to validation, session checks and controllers.
import { Router } from 'express'
import { rateLimit } from 'express-rate-limit'
import { register, login, getCurrentUser, logout } from '../controllers/authController.js'
import { validateCredentials } from '../middleware/validationMiddleware.js'
import { requireAuth } from '../middleware/authMiddleware.js'

const router = Router({ caseSensitive: true, strict: true })
const limitAttempts = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: { code: 'TOO_MANY_ATTEMPTS', message: 'Please try again in 15 minutes.' } },
})

router.use((req, res, next) => {
  res.set('Cache-Control', 'no-store')
  next()
})
router.post('/register', limitAttempts, validateCredentials, register)
router.post('/login', limitAttempts, validateCredentials, login)

router.get('/me', requireAuth, getCurrentUser)
router.post('/logout', requireAuth, logout)

export default router
