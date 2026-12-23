// Protect admin user directory and worker approval routes.
import { Router } from 'express'
import { requireAuth } from '../middleware/authMiddleware.js'
import { requireRole } from '../middleware/roleMiddleware.js'
import { listAdminUsers, listAdminWorkers, updateApproval } from '../controllers/adminController.js'

const router = Router()
router.use(requireAuth, requireRole('admin'))
router.get('/users', listAdminUsers)
router.get('/workers', listAdminWorkers)
router.patch('/workers/:id/approval', updateApproval)

export default router
