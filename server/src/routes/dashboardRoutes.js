// Require the current account to match the requested dashboard.
import { Router } from 'express'
import { requireAuth } from '../middleware/authMiddleware.js'
import { requireRole } from '../middleware/roleMiddleware.js'
import { getDashboard } from '../controllers/dashboardController.js'

const router = Router()

function checkDashboardRole(req, res, next) {
  const role = req.query.role ?? req.user.role
  if (!['customer', 'worker', 'admin'].includes(role)) {
    return res.status(400).json({ error: { code: 'INVALID_ROLE', message: 'Unknown dashboard.' } })
  }
  return requireRole(role)(req, res, next)
}

router.get('/', requireAuth, checkDashboardRole, getDashboard)

export default router
