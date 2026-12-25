// Confirm ownership of a new account's email address before permitting sign-in.
import { setTimeout as delay } from 'node:timers/promises'
import bcrypt from 'bcrypt'
import User from '../models/User.js'
import { accountEmailReady, createAccountToken, hashAccountToken, sendAccountLink, validAccountEmail, validAccountToken } from './accountEmail.js'

export async function sendEmailVerification(email) {
  const now = Date.now()
  const token = createAccountToken()
  const emailVerificationHash = hashAccountToken(token)
  const account = await User.findOneAndUpdate({
    email, emailVerificationRequired: true, emailVerifiedAt: null,
    $or: [
      { emailVerificationRequestedAt: { $exists: false } },
      { emailVerificationRequestedAt: { $lte: new Date(now - 60_000) } },
    ],
  }, { $set: {
    emailVerificationHash,
    emailVerificationExpiresAt: new Date(now + 20 * 60_000),
    emailVerificationRequestedAt: new Date(now),
  } }).select('_id').lean()
  if (!account) return

  try {
    await sendAccountLink(email, '/verify-email', token, 'Verify your FixFlow email')
  } catch {
    console.warn(JSON.stringify({ event: 'email_verification_delivery_failed' }))
    await User.updateOne({ _id: account._id, emailVerificationHash }, {
      $unset: { emailVerificationHash: 1, emailVerificationExpiresAt: 1 },
    })
  }
}

export async function resendEmailVerification(req, res) {
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : ''
  if (!validAccountEmail(email)) return res.status(400).json({ error: { code: 'INVALID_INPUT', message: 'Enter a valid email address.' } })
  if (!accountEmailReady()) return res.status(503).json({ error: { code: 'VERIFICATION_UNAVAILABLE', message: 'Email verification is unavailable right now.' } })
  await Promise.all([sendEmailVerification(email), delay(3200)])
  res.status(202).json({ data: { message: 'If your account is awaiting verification, check your inbox for a link.' } })
}

export async function verifyEmail(req, res) {
  const { token, password } = req.body ?? {}
  const invalid = { error: { code: 'INVALID_VERIFICATION', message: 'The link or password is invalid, or the link has expired.' } }
  if (!validAccountToken(token) || typeof password !== 'string' || !password || Buffer.byteLength(password) > 72) {
    return res.status(400).json(invalid)
  }
  const filter = { emailVerificationRequired: true, emailVerifiedAt: null, emailVerificationHash: hashAccountToken(token) }
  const account = await User.findOne({ ...filter, emailVerificationExpiresAt: { $gt: new Date() } }).select('+passwordHash').lean()
  // Require the signup password as well as the inbox link before activating the account.
  if (!account || !await bcrypt.compare(password, account.passwordHash)) return res.status(400).json(invalid)
  const result = await User.updateOne({
    ...filter, _id: account._id, passwordHash: account.passwordHash, emailVerificationExpiresAt: { $gt: new Date() },
  }, {
    $set: { emailVerifiedAt: new Date() },
    $unset: { emailVerificationRequired: 1, emailVerificationHash: 1, emailVerificationExpiresAt: 1, emailVerificationRequestedAt: 1 },
  })
  if (result.modifiedCount !== 1) return res.status(400).json(invalid)
  res.sendStatus(204)
}
