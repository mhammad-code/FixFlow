// Connect to MongoDB and report the current Mongoose connection state.
import mongoose from 'mongoose'
import User from '../models/User.js'
import Category from '../models/Category.js'
import WorkerProfile from '../models/WorkerProfile.js'
import Booking from '../models/Booking.js'
import Review from '../models/Review.js'
import BookingFeedback from '../models/BookingFeedback.js'

export async function connectDatabase(uri) {
  if (!uri) throw new Error('MONGODB_URI is required')
  const started = performance.now()
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 })
  const connected = performance.now()

  // Wait for unique indexes before the API or seed can write data.
  await Promise.all([User.init(), Category.init(), WorkerProfile.init(), Booking.init(), Review.init(), BookingFeedback.init()])
  if (process.env.VERCEL === '1') {
    console.info(JSON.stringify({ event: 'database_initialized', region: process.env.VERCEL_REGION,
      connectMs: Math.round(connected - started), indexWaitMs: Math.round(performance.now() - connected) }))
  }
}

export async function isDatabaseReady() {
  const db = mongoose.connection.db
  if (!db) return false
  try {
    // A resumed function can have an old heartbeat even when MongoDB can serve requests.
    await db.command({ ping: 1 }, { timeoutMS: 5000 })
    return true
  } catch {
    return false
  }
}
