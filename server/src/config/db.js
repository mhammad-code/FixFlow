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
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 })

  // Wait for unique indexes before the API or seed can write data.
  await Promise.all([User.init(), Category.init(), WorkerProfile.init(), Booking.init(), Review.init(), BookingFeedback.init()])
}

export function isDatabaseReady() {
  return mongoose.connection.readyState === 1
}
