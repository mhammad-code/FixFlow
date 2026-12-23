// Store a single customer review for a completed visit.
import mongoose from 'mongoose'

const reviewSchema = new mongoose.Schema({
  // The booking supplies both participant IDs and may be reviewed only once.
  bookingId: { type: mongoose.Schema.Types.ObjectId, ref: 'Booking', required: true, unique: true },
  customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  workerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  rating: { type: Number, required: true, enum: [1, 2, 3, 4, 5] },
  comment: { type: String, required: true, trim: true },
}, { timestamps: true })

export default mongoose.model('Review', reviewSchema)
