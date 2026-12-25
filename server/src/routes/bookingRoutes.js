// Protect booking creation, listing, detail and status update routes.
import { Router } from 'express'
import { requireAuth } from '../middleware/authMiddleware.js'
import { requireRole } from '../middleware/roleMiddleware.js'
import { limitRequests } from '../middleware/securityMiddleware.js'
import { createBookingFeedback } from '../controllers/bookingFeedbackController.js'
import { createBooking, listBookings, getBooking, updateBookingStatus } from '../controllers/bookingController.js'

const router = Router()
const limitBookings = limitRequests('booking_create', 12, 15 * 60 * 1000,
  'Too many booking attempts. Please try again in 15 minutes.', true)
router.post('/', requireAuth, requireRole('customer'), limitBookings, createBooking)
router.get('/', requireAuth, listBookings)
router.get('/:id', requireAuth, getBooking)
router.post('/:id/feedback', requireAuth, requireRole('customer'), createBookingFeedback)
router.patch('/:id/status', requireAuth, updateBookingStatus)

export default router
