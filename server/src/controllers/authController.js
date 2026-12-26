// Register accounts, verify passwords and manage signed-in sessions.
import bcrypt from 'bcrypt'
import User from '../models/User.js'
import WorkerProfile from '../models/WorkerProfile.js'
import { setSessionCookie, clearSessionCookie } from '../middleware/authMiddleware.js'
import { accountEmailReady } from './accountEmail.js'
import { sendEmailVerification } from './emailVerificationController.js'

const PASSWORD_HASH_COST = 12
// Public placeholder hash at the same cost as account hashes. It belongs to no account.
const MISSING_ACCOUNT_HASH = '$2b$12$HqUulBw3UEF4hk.4qYZcpOC92P5UG4mTe8vu5F7Tbf10TwiDAXw5K'

function safeAccount(user) {
  return { id: user.id, name: user.name, email: user.email, role: user.role }
}

export async function register(req, res) {
  const { name, email, password, phone, role } = req.body
  const passwordHash = await bcrypt.hash(password, PASSWORD_HASH_COST)
  const verificationRequired = accountEmailReady()
  const user = await User.create({ name, email, passwordHash, phone, role, emailVerificationRequired: verificationRequired })
  if (role === 'worker') {
    try {
      // Model defaults keep the new profile pending and unavailable.
      await WorkerProfile.create({ userId: user._id })
    } catch (error) {
      // Standalone MongoDB has no transactions. Undo only this incomplete signup.
      await User.deleteOne({ _id: user._id })
      throw error
    }
  }
  if (verificationRequired) await sendEmailVerification(email)
  res.status(201).json({ data: { ...safeAccount(user), verificationRequired } })
}

export async function login(req, res) {
  const { email, password } = req.body
  const user = await User.findOne({ email }).select('+passwordHash +sessionVersion')
  const passwordMatches = await bcrypt.compare(password, user?.passwordHash ?? MISSING_ACCOUNT_HASH)
  if (!user || !passwordMatches) {
    return res.status(401).json({
      error: { code: 'LOGIN_FAILED', message: 'Incorrect email or password.' },
    })
  }
  if (user.emailVerificationRequired && !user.emailVerifiedAt) {
    return res.status(403).json({ error: { code: 'EMAIL_NOT_VERIFIED', message: 'Verify your email before logging in.' } })
  }
  setSessionCookie(res, user)
  res.json({ data: safeAccount(user) })
}

export function getCurrentUser(req, res) {
  res.json({ data: safeAccount(req.user) })
}

export async function logout(req, res) {
  // Invalidate all earlier cookies even if a browser retained a copy.
  await User.updateOne({ _id: req.user._id }, { $inc: { sessionVersion: 1 } })
  clearSessionCookie(res)
  res.sendStatus(204)
}
