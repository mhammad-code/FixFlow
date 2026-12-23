// Match a signed cookie to the current account and its session version.
import jwt from 'jsonwebtoken'
import User from '../models/User.js'

const cookieOptions = {
  httpOnly: true,
  sameSite: 'lax',
  secure: process.env.NODE_ENV === 'production',
  path: '/api',
}

// A demo session must never be accepted by the normal application.
const audience = process.argv.includes('--demo') ? 'fixflow-demo' : 'fixflow'

export function setSessionCookie(res, user) {
  const token = jwt.sign({ version: user.sessionVersion }, process.env.JWT_SECRET, {
    subject: user.id, audience, expiresIn: '2h', algorithm: 'HS256',
  })
  res.cookie(audience, token, { ...cookieOptions, maxAge: 2 * 60 * 60 * 1000 })
}

export function clearSessionCookie(res) {
  res.clearCookie(audience, cookieOptions)
}

export async function requireAuth(req, res, next) {
  const unauthorized = { error: { code: 'NO_SESSION', message: 'Please log in again.' } }
  let payload
  try {
    payload = jwt.verify(req.cookies[audience], process.env.JWT_SECRET, {
      audience, algorithms: ['HS256'],
    })
  } catch {
    return res.status(401).json(unauthorized)
  }

  // Read the role from MongoDB so changes take effect on the next request.
  const user = await User.findById(payload.sub).select('+sessionVersion')
  if (!user || user.sessionVersion !== payload.version) {
    return res.status(401).json(unauthorized)
  }
  req.user = user
  next()
}
