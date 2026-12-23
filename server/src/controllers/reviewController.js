// Allow the booking customer to submit one integer rating and plain-text comment after completion.
import mongoose from 'mongoose'
import Booking from '../models/Booking.js'
import Review from '../models/Review.js'

export async function createReview(req, res) {
  const { id } = req.params
  if (!mongoose.isValidObjectId(id)) {
    return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Booking not found.' } })
  }

  const rating = Number(req.body?.rating)
  const comment = typeof req.body?.comment === 'string' ? req.body.comment.trim() : ''

  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return res.status(400).json({
      error: { code: 'INVALID_RATING', message: 'Choose a whole-number rating from 1 to 5.' },
    })
  }
  if (comment.length < 3 || comment.length > 500) {
    return res.status(400).json({
      error: { code: 'INVALID_COMMENT', message: 'Write a short review comment (3 to 500 characters).' },
    })
  }

  const booking = await Booking.findById(id).select('customerId workerId status').lean()
  if (!booking) {
    return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Booking not found.' } })
  }

  if (!booking.customerId.equals(req.user._id)) {
    return res.status(403).json({
      error: { code: 'FORBIDDEN', message: 'Only the customer who booked this visit can review it.' },
    })
  }

  if (booking.status !== 'completed') {
    return res.status(409).json({
      error: { code: 'BOOKING_NOT_COMPLETED', message: 'You can only review a completed visit.' },
    })
  }

  const existing = await Review.findOne({ bookingId: booking._id }).select('_id').lean()
  if (existing) {
    return res.status(409).json({
      error: { code: 'REVIEW_EXISTS', message: 'You have already reviewed this visit.' },
    })
  }

  // Derive both participant IDs from the booking record rather than trusting client input.
  const review = await Review.create({
    bookingId: booking._id,
    customerId: booking.customerId,
    workerId: booking.workerId,
    rating,
    comment,
  })

  res.status(201).json({
    data: {
      id: review._id,
      bookingId: review.bookingId,
      rating: review.rating,
      comment: review.comment,
      createdAt: review.createdAt,
    },
  })
}
