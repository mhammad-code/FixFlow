// Define a service shared by worker profiles and bookings.
import mongoose from 'mongoose'

const categorySchema = new mongoose.Schema({
  // The slug is the stable key used in directory URLs and repeat seed runs.
  slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
  name: { type: String, required: true, trim: true },
  iconKey: { type: String, required: true, trim: true },
  active: { type: Boolean, default: true },
}, { timestamps: true })

export default mongoose.model('Category', categorySchema)
