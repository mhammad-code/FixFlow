// Store private complaints and suggestions tied to a customer's booking.
import mongoose from 'mongoose'

export const feedbackKinds = ['complaint', 'suggestion']

const bookingFeedbackSchema = new mongoose.Schema({
  bookingId: { type: mongoose.Schema.Types.ObjectId, ref: 'Booking', required: true },
  customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  workerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  kind: { type: String, enum: feedbackKinds, required: true },
  message: { type: String, trim: true, minlength: 10, maxlength: 1000, required: true },
}, { timestamps: true })

bookingFeedbackSchema.index({ bookingId: 1, kind: 1 }, { unique: true })
bookingFeedbackSchema.index({ createdAt: -1 })

export default mongoose.model('BookingFeedback', bookingFeedbackSchema)
