// Register accounts, verify passwords and manage signed-in sessions.
import bcrypt from 'bcrypt'
import User from '../models/User.js'
import WorkerProfile from '../models/WorkerProfile.js'
import { setSessionCookie, clearSessionCookie } from '../middleware/authMiddleware.js'

function safeAccount(user) {
  return { id: user.id, name: user.name, email: user.email, role: user.role }
}

export async function register(req, res) {
  const { name, email, password, role } = req.body
  const passwordHash = await bcrypt.hash(password, 12)
  const user = await User.create({ name, email, passwordHash, role })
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
  setSessionCookie(res, user)
  res.status(201).json({ data: safeAccount(user) })
}

export async function login(req, res) {
  const { email, password } = req.body
  const user = await User.findOne({ email }).select('+passwordHash +sessionVersion')
  if (!user || !await bcrypt.compare(password, user.passwordHash)) {
    return res.status(401).json({
      error: { code: 'LOGIN_FAILED', message: 'Incorrect email or password.' },
    })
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
