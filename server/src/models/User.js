// Store the shared login identity for customers, workers and administrators.
import mongoose from 'mongoose'

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, lowercase: true, trim: true, unique: true },
  passwordHash: { type: String, required: true, select: false },
  phone: { type: String, trim: true, select: false },
  role: { type: String, required: true, enum: ['customer', 'worker', 'admin'] },
  // Increasing this number invalidates older sessions for the account.
  sessionVersion: { type: Number, default: 0, min: 0, select: false },
}, { timestamps: true })

export default mongoose.model('User', userSchema)
