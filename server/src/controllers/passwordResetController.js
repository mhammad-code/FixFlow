// Issue short-lived password reset links and invalidate existing sessions after a reset.
import { setTimeout as delay } from 'node:timers/promises'
import bcrypt from 'bcrypt'
import User from '../models/User.js'
import {
  accountEmailReady,
  createAccountToken,
  hashAccountToken,
  sendAccountLink,
  validAccountEmail,
  validAccountToken,
} from './accountEmail.js'

const RESET_WINDOW_MS = 20 * 60 * 1000
const SEND_COOLDOWN_MS = 60 * 1000

export async function requestPasswordReset(req, res) {
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : ''
  if (!validAccountEmail(email)) return res.status(400).json({ error: { code: 'INVALID_INPUT', message: 'Enter a valid email address.' } })
  if (!accountEmailReady()) return res.status(503).json({ error: { code: 'RESET_UNAVAILABLE', message: 'Password reset is unavailable right now.' } })
  const minimumResponseTime = delay(3200)
  const now = Date.now()
  const token = createAccountToken()
  const tokenHash = hashAccountToken(token)
  const recipient = await User.findOneAndUpdate({
    email,
    $or: [
      { passwordResetRequestedAt: { $exists: false } },
      { passwordResetRequestedAt: { $lte: new Date(now - SEND_COOLDOWN_MS) } },
    ],
  }, {
    $set: { passwordResetHash: tokenHash, passwordResetExpiresAt: new Date(now + RESET_WINDOW_MS), passwordResetRequestedAt: new Date(now) },
  }).select('_id')
  if (recipient) {
    try {
      await sendAccountLink(email, '/reset-password', token, 'Reset your FixFlow password')
    } catch {
      console.warn(JSON.stringify({ event: 'password_reset_delivery_failed' }))
      await User.updateOne({ _id: recipient._id, passwordResetHash: tokenHash }, { $unset: { passwordResetHash: 1, passwordResetExpiresAt: 1 } })
    }
  }
  await minimumResponseTime
  res.status(202).json({ data: { message: 'If an account matches that email, check your inbox for a reset link.' } })
}

export async function resetPassword(req, res) {
  const { token, password } = req.body ?? {}
  const invalid = { error: { code: 'INVALID_RESET', message: 'The reset link is invalid or has expired.' } }
  if (!validAccountToken(token) || typeof password !== 'string' || password.length < 8 || Buffer.byteLength(password) > 72) return res.status(400).json(invalid)
  const tokenFilter = { passwordResetHash: hashAccountToken(token), passwordResetExpiresAt: { $gt: new Date() } }
  const user = await User.exists(tokenFilter)
  if (!user) return res.status(400).json(invalid)
  const passwordHash = await bcrypt.hash(password, 12)
  const updated = await User.updateOne({ ...tokenFilter, _id: user._id, passwordResetExpiresAt: { $gt: new Date() } }, {
    $set: { passwordHash },
    $unset: { passwordResetHash: 1, passwordResetExpiresAt: 1, passwordResetRequestedAt: 1 },
    $inc: { sessionVersion: 1 },
  })
  if (updated.modifiedCount !== 1) return res.status(400).json(invalid)
  res.sendStatus(204)
}
