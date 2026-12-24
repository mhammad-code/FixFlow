// Connect account requests to validation, session checks and controllers.
import { Router } from 'express'
import { register, login, getCurrentUser, logout } from '../controllers/authController.js'
import { validateCredentials } from '../middleware/validationMiddleware.js'
import { requireAuth } from '../middleware/authMiddleware.js'
import { limitRequests } from '../middleware/securityMiddleware.js'

const router = Router({ caseSensitive: true, strict: true })
const limitAttempts = limitRequests('auth', 20, 15 * 60 * 1000,
  'Please try again in 15 minutes.')
router.post('/register', limitAttempts, validateCredentials, register)
router.post('/login', limitAttempts, validateCredentials, login)

router.get('/me', requireAuth, getCurrentUser)
router.post('/logout', requireAuth, logout)

export default router
