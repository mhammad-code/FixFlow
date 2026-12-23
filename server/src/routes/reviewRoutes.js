// Protect review submission so only the authenticated booking customer can post one review.
import { Router } from 'express'
import { requireAuth } from '../middleware/authMiddleware.js'
import { requireRole } from '../middleware/roleMiddleware.js'
import { createReview } from '../controllers/reviewController.js'

const router = Router()
router.post('/:id/review', requireAuth, requireRole('customer'), createReview)

export default router
