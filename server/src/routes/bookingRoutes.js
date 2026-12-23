// Protect booking creation and list routes with session and role checks.
import { Router } from 'express'
import { requireAuth } from '../middleware/authMiddleware.js'
import { requireRole } from '../middleware/roleMiddleware.js'
import { createBooking, listBookings } from '../controllers/bookingController.js'

const router = Router()
router.post('/', requireAuth, requireRole('customer'), createBooking)
router.get('/', requireAuth, listBookings)

export default router
