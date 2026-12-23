// Record a scheduled visit, its original fee and the history of decisions.
import mongoose from 'mongoose'

const statuses = ['pending', 'accepted', 'in_progress', 'completed', 'rejected', 'cancelled']
const historySchema = new mongoose.Schema({
  status: { type: String, enum: statuses, required: true },
  actorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  time: { type: Date, required: true },
}, { _id: false })

const bookingSchema = new mongoose.Schema({
  // Both participants reference User accounts, including the worker.
  customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  workerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  // Keep the category and fee agreed at booking time even if the profile changes.
  categoryId: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true, immutable: true },
  feePKR: { type: Number, required: true, min: 0, immutable: true },
  scheduledAt: { type: Date, required: true },
  address: { type: String, required: true, trim: true, select: false },
  issue: { type: String, required: true, trim: true },
  status: { type: String, enum: statuses, default: 'pending', required: true },
  history: [historySchema],
  slotHeld: { type: Boolean, default: true, required: true },
}, { timestamps: true })

bookingSchema.index({ customerId: 1, scheduledAt: -1 })
bookingSchema.index({ workerId: 1, scheduledAt: -1 })
// Only rejection or cancellation releases the hour. Keep released visits in history.
bookingSchema.index({ workerId: 1, scheduledAt: 1 }, {
  unique: true,
  partialFilterExpression: { slotHeld: true },
})

export default mongoose.model('Booking', bookingSchema)
