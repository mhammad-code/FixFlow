// Store one service profile and weekly schedule per worker account.
import mongoose from 'mongoose'

const workerProfileSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  // A new worker can finish these fields while waiting for approval.
  categoryId: { type: mongoose.Schema.Types.ObjectId, ref: 'Category' },
  city: { type: String, trim: true },
  area: { type: String, trim: true },
  bio: { type: String, trim: true },
  experienceYears: { type: Number, min: 0 },
  visitFeePKR: { type: Number, min: 0 },
  imageKey: { type: String, trim: true },
  // Local weekdays use Sunday = 0 through Saturday = 6.
  availableWeekdays: [{ type: Number, enum: [0, 1, 2, 3, 4, 5, 6] }],
  available: { type: Boolean, default: false },
  approval: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending', required: true },
  rejectionReason: { type: String, trim: true },
}, { timestamps: true, collection: 'workerProfiles' })

workerProfileSchema.index({ approval: 1, categoryId: 1, city: 1, area: 1 })

export default mongoose.model('WorkerProfile', workerProfileSchema)
