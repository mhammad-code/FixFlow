// Accept private booking feedback from its customer and show it to administrators.
import mongoose from 'mongoose'
import Booking from '../models/Booking.js'
import BookingFeedback, { feedbackKinds } from '../models/BookingFeedback.js'

export async function createBookingFeedback(req, res) {
  const { id } = req.params
  const { kind } = req.body || {}
  const message = typeof req.body?.message === 'string' ? req.body.message.trim() : ''
  if (!feedbackKinds.includes(kind) || message.length < 10 || message.length > 1000) {
    return res.status(400).json({ error: { code: 'INVALID_FEEDBACK', message: 'Choose a feedback type and enter 10 to 1000 characters.' } })
  }
  const booking = mongoose.isValidObjectId(id)
    ? await Booking.findOne({ _id: id, customerId: req.user._id }).select('customerId workerId').lean()
    : null
  if (!booking) {
    return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Booking not found.' } })
  }
  try {
    const feedback = await BookingFeedback.create({
      bookingId: booking._id, customerId: booking.customerId, workerId: booking.workerId, kind, message,
    })
    res.status(201).json({ data: { kind: feedback.kind } })
  } catch (error) {
    if (error.code !== 11000) throw error
    res.status(409).json({ error: { code: 'FEEDBACK_EXISTS', message: 'You already sent this type of feedback for this booking.' } })
  }
}

export async function listBookingFeedback(req, res) {
  const records = await BookingFeedback.find().sort({ createdAt: -1 }).limit(50)
    .populate('customerId', 'name').populate('workerId', 'name').lean()
  res.json({
    data: records.map(record => ({
      id: record._id,
      bookingId: record.bookingId,
      kind: record.kind,
      message: record.message,
      customerName: record.customerId?.name,
      workerName: record.workerId?.name,
      createdAt: record.createdAt,
    })),
  })
}
