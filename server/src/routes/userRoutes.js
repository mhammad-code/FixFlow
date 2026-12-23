// Protect personal profile read and update routes for signed-in users.
import { Router } from 'express'
import { requireAuth } from '../middleware/authMiddleware.js'
import { getProfile, updateProfile } from '../controllers/userController.js'

const router = Router()
router.get('/me', requireAuth, getProfile)
router.patch('/me', requireAuth, updateProfile)

export default router
