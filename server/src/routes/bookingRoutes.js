// Protect booking creation, listing, detail and status update routes.
import { Router } from 'express'
import { requireAuth } from '../middleware/authMiddleware.js'
import { requireRole } from '../middleware/roleMiddleware.js'
import { createBooking, listBookings, getBooking, updateBookingStatus } from '../controllers/bookingController.js'

const router = Router()
router.post('/', requireAuth, requireRole('customer'), createBooking)
router.get('/', requireAuth, listBookings)
router.get('/:id', requireAuth, getBooking)
router.patch('/:id/status', requireAuth, updateBookingStatus)

export default router
