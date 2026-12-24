// Set browser security headers and bound repeated writes to the API.
import { rateLimit } from 'express-rate-limit'

const contentSecurityPolicy = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join('; ')

export function setBrowserSecurityHeaders(req, res, next) {
  res.set({
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
  })
  if (process.env.NODE_ENV === 'production') {
    res.set('Content-Security-Policy', contentSecurityPolicy)
    if (req.secure) res.set('Strict-Transport-Security', 'max-age=31536000')
  }
  next()
}

export function limitRequests(action, limit, windowMs, message, accountOnly = false) {
  return rateLimit({
    limit,
    windowMs,
    standardHeaders: true,
    legacyHeaders: false,
    ...(accountOnly && { keyGenerator: req => String(req.user._id) }),
    handler(_req, res) {
      console.warn(JSON.stringify({ event: 'rate_limit_exceeded', action }))
      res.status(429).json({ error: { code: 'TOO_MANY_ATTEMPTS', message } })
    },
  })
}
