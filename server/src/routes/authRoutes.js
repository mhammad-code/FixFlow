// Connect account requests to validation, session checks and controllers.
import { Router } from 'express'
import { register, login, getCurrentUser, logout } from '../controllers/authController.js'
import { requestPasswordReset, resetPassword } from '../controllers/passwordResetController.js'
import { resendEmailVerification, verifyEmail } from '../controllers/emailVerificationController.js'
import { validateCredentials } from '../middleware/validationMiddleware.js'
import { requireAuth } from '../middleware/authMiddleware.js'
import { limitRequests } from '../middleware/securityMiddleware.js'

const router = Router({ caseSensitive: true, strict: true })
const limitAttempts = limitRequests('auth', 20, 15 * 60 * 1000,
  'Please try again in 15 minutes.')
router.post('/register', limitAttempts, validateCredentials, register)
router.post('/login', limitAttempts, validateCredentials, login)
const limitResetEmails = limitRequests('reset_email', 6, 15 * 60 * 1000,
  'Too many password reset requests. Please try again in 15 minutes.')
const limitResetAttempts = limitRequests('reset_password', 20, 15 * 60 * 1000,
  'Too many reset attempts. Please try again in 15 minutes.')
router.post('/forgot-password', limitResetEmails, requestPasswordReset)
router.post('/reset-password', limitResetAttempts, resetPassword)
const limitVerificationEmails = limitRequests('verification_email', 6, 15 * 60 * 1000, 'Please try again in 15 minutes.')
const limitVerificationAttempts = limitRequests('verify_email', 20, 15 * 60 * 1000, 'Please try again in 15 minutes.')
router.post('/resend-verification', limitVerificationEmails, resendEmailVerification)
router.post('/verify-email', limitVerificationAttempts, verifyEmail)

router.get('/me', requireAuth, getCurrentUser)
router.post('/logout', requireAuth, logout)

export default router
