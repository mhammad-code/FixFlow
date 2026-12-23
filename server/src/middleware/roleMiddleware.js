// Allow only authenticated accounts whose current role matches the route.
export function requireRole(...allowedRoles) {
  return function checkRole(req, res, next) {
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        error: { code: 'FORBIDDEN', message: 'This page is for a different account type.' },
      })
    }
    next()
  }
}
