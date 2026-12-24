// Allow signed-in users to read and update only their own personal details.
import User from '../models/User.js'

export async function getProfile(req, res) {
  const user = await User.findById(req.user._id).select('name email role +phone').lean()
  res.json({
    data: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      phone: user.phone || '',
    },
  })
}

export async function updateProfile(req, res) {
  const { name, phone } = req.body || {}
  const updates = {}

  if (name !== undefined) {
    const trimmed = typeof name === 'string' ? name.trim() : ''
    if (trimmed.length < 2 || trimmed.length > 80) {
      return res.status(400).json({
        error: { code: 'INVALID_NAME', message: 'Name must be between 2 and 80 characters.' },
      })
    }
    updates.name = trimmed
  }

  if (phone !== undefined) {
    const trimmed = typeof phone === 'string' ? phone.trim() : ''
    if (trimmed.length > 24) {
      return res.status(400).json({
        error: { code: 'INVALID_PHONE', message: 'Phone number is too long.' },
      })
    }
    updates.phone = trimmed
  }

  if (Object.keys(updates).length === 0) {
    return res.status(400).json({
      error: { code: 'NO_CHANGES', message: 'Provide a name or phone number to update.' },
    })
  }

  const user = await User.findByIdAndUpdate(
    req.user._id,
    { $set: updates },
    { returnDocument: 'after', runValidators: true },
  ).select('name email role phone')

  res.json({
    data: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      phone: user.phone || '',
    },
  })
}
