// Create validated customer bookings and return role-scoped booking lists.
import mongoose from 'mongoose'
import Booking, { bookingStatuses } from '../models/Booking.js'
import Review from '../models/Review.js'
import BookingFeedback from '../models/BookingFeedback.js'
import WorkerProfile from '../models/WorkerProfile.js'
import {
  getKarachiDateString,
  getKarachiWeekday,
  isWithinBookingWindow,
} from './workerController.js'

const PKT_OFFSET_MS = 5 * 60 * 60 * 1000

function getKarachiHour(date) {
  return new Date(date.getTime() + PKT_OFFSET_MS).getUTCHours()
}

export async function createBooking(req, res) {
  const { workerId, scheduledAt, address, issue } = req.body || {}

  if (!mongoose.isValidObjectId(workerId)) {
    return res.status(400).json({ error: { code: 'INVALID_WORKER', message: 'Invalid professional selected.' } })
  }

  const trimmedAddress = typeof address === 'string' ? address.trim() : ''
  const trimmedIssue = typeof issue === 'string' ? issue.trim() : ''

  if (trimmedAddress.length < 5 || trimmedAddress.length > 300) {
    return res.status(400).json({
      error: { code: 'INVALID_ADDRESS', message: 'Enter a service address (5 to 300 characters).' },
    })
  }
  if (trimmedIssue.length < 5 || trimmedIssue.length > 500) {
    return res.status(400).json({
      error: { code: 'INVALID_ISSUE', message: 'Describe the issue (5 to 500 characters).' },
    })
  }

  const slotDate = new Date(scheduledAt)
  if (Number.isNaN(slotDate.getTime())) {
    return res.status(400).json({ error: { code: 'INVALID_SLOT', message: 'Choose a valid date and time.' } })
  }
  if (slotDate.getTime() <= Date.now()) {
    return res.status(400).json({ error: { code: 'PAST_SLOT', message: 'Choose a future time slot.' } })
  }
  if (slotDate.getUTCMinutes() !== 0 || slotDate.getUTCSeconds() !== 0 || slotDate.getUTCMilliseconds() !== 0) {
    return res.status(400).json({ error: { code: 'INVALID_SLOT', message: 'Visits must start on the hour.' } })
  }

  const dateString = getKarachiDateString(slotDate)
  const hourPKT = getKarachiHour(slotDate)
  if (!isWithinBookingWindow(dateString) || hourPKT < 9 || hourPKT > 17) {
    return res.status(400).json({
      error: { code: 'OUT_OF_RANGE', message: 'Choose a time between 09:00 and 17:00 within the next 14 days.' },
    })
  }

  // Always read the worker profile and fee from the database instead of trusting the browser.
  const workerObjectId = new mongoose.Types.ObjectId(workerId)
  if (workerObjectId.equals(req.user._id)) {
    return res.status(400).json({ error: { code: 'INVALID_WORKER', message: 'You cannot book your own profile.' } })
  }
  const profile = await WorkerProfile.findOne({ userId: workerObjectId, approval: 'approved', available: true })
    .populate('userId', 'name role')
    .populate('categoryId', 'name active')
    .lean()

  if (!profile || profile.userId?.role !== 'worker' || !profile.categoryId?.active) {
    return res.status(404).json({ error: { code: 'WORKER_UNAVAILABLE', message: 'This professional is not accepting bookings.' } })
  }

  const weekday = getKarachiWeekday(dateString)
  if (!Array.isArray(profile.availableWeekdays) || !profile.availableWeekdays.includes(weekday)) {
    return res.status(400).json({
      error: { code: 'DAY_UNAVAILABLE', message: 'This professional does not work on the selected day.' },
    })
  }

  const booking = await Booking.create({
    customerId: req.user._id,
    workerId: workerObjectId,
    categoryId: profile.categoryId._id,
    feePKR: profile.visitFeePKR,
    scheduledAt: slotDate,
    address: trimmedAddress,
    issue: trimmedIssue,
    status: 'pending',
    slotHeld: true,
    history: [{ status: 'pending', actorId: req.user._id, time: new Date() }],
  })

  res.status(201).json({
    data: {
      id: booking._id,
      workerId: booking.workerId,
      workerName: profile.userId.name,
      category: profile.categoryId.name,
      feePKR: booking.feePKR,
      scheduledAt: booking.scheduledAt,
      issue: booking.issue,
      status: booking.status,
      createdAt: booking.createdAt,
    },
  })
}

export async function listBookings(req, res) {
  const filter = {}
  if (req.user.role === 'customer') filter.customerId = req.user._id
  else if (req.user.role === 'worker') filter.workerId = req.user._id

  const statusQuery = typeof req.query.status === 'string' ? req.query.status.trim() : ''
  if (statusQuery && bookingStatuses.includes(statusQuery)) {
    filter.status = statusQuery
  }

  const sort = req.user.role === 'admin'
    ? { scheduledAt: -1 }
    : { createdAt: -1, _id: -1 }

  const bookings = await Booking.find(filter)
    .sort(sort)
    .limit(50)
    .populate('workerId', 'name')
    .populate('customerId', 'name')
    .populate('categoryId', 'name')
    .lean()

  const completedIds = req.user.role === 'customer' || req.user.role === 'worker'
    ? bookings.filter(item => item.status === 'completed').map(item => item._id)
    : []
  // Look up submitted reviews for this page of completed bookings in one query.
  const reviews = completedIds.length
    ? await Review.find({ bookingId: { $in: completedIds } }).select('bookingId rating -_id').lean()
    : []
  const ratingsByBooking = new Map(reviews.map(review => [String(review.bookingId), review.rating]))

  res.json({
    data: bookings.map(item => ({
      id: item._id,
      workerId: item.workerId?._id,
      customerId: item.customerId?._id,
      workerName: item.workerId?.name || 'Professional',
      customerName: item.customerId?.name || 'Customer',
      category: item.categoryId?.name || 'Service',
      feePKR: item.feePKR,
      scheduledAt: item.scheduledAt,
      issue: item.issue,
      status: item.status,
      canReview: req.user.role === 'customer' && item.status === 'completed' && !ratingsByBooking.has(String(item._id)),
      rating: req.user.role === 'worker' ? ratingsByBooking.get(String(item._id)) : undefined,
      overdue: isAwaitingDecisionPastStart(item),
      createdAt: item.createdAt,
    })),
  })
}

const TRANSITIONS = {
  accept: { role: 'worker', from: ['pending'], to: 'awaiting_confirmation', requireBeforeStart: true, releaseSlot: false },
  reject: { role: 'worker', from: ['pending'], to: 'rejected', releaseSlot: true },
  cancel: { role: 'customer', from: ['pending'], to: 'cancelled', requireBeforeStart: true, releaseSlot: true },
  confirm: { role: 'customer', from: ['awaiting_confirmation'], to: 'accepted', requireBeforeStart: true, releaseSlot: false },
  decline: { role: 'customer', from: ['awaiting_confirmation'], to: 'declined', requireBeforeStart: true, releaseSlot: true },
  start: { role: 'worker', from: ['accepted'], to: 'in_progress', requireStarted: true, releaseSlot: false },
  complete: { role: 'worker', from: ['in_progress'], to: 'completed', releaseSlot: false },
}

const WORKER_CONTACT_STATUSES = ['accepted', 'in_progress', 'completed']

function isAwaitingDecisionPastStart(booking) {
  return ['pending', 'awaiting_confirmation'].includes(booking.status) &&
    new Date(booking.scheduledAt).getTime() <= Date.now()
}

export async function getBooking(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Booking not found.' } })
  }

  const booking = await Booking.findById(req.params.id)
    .select('+address')
    .populate('workerId', 'name +phone')
    .populate('customerId', 'name +phone')
    .populate('categoryId', 'name')
    .populate('history.actorId', 'name role')
    .lean()

  if (!booking) {
    return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Booking not found.' } })
  }

  const isCustomer = req.user.role === 'customer' && booking.customerId?._id.equals(req.user._id)
  const isWorker = req.user.role === 'worker' && booking.workerId?._id.equals(req.user._id)
  const isAdmin = req.user.role === 'admin'

  if (!isCustomer && !isWorker && !isAdmin) {
    return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Booking not found.' } })
  }

  // Share private visit details only with the booking parties after confirmation.
  const canSeePrivateContact = isCustomer || isAdmin || (isWorker && WORKER_CONTACT_STATUSES.includes(booking.status))
  const canSeePartyPhones = isAdmin || ((isCustomer || isWorker) && WORKER_CONTACT_STATUSES.includes(booking.status))
  const review = booking.status === 'completed'
    ? await Review.findOne({ bookingId: booking._id }).select('rating comment createdAt').lean()
    : null
  const feedbackKindsSubmitted = isCustomer
    ? await BookingFeedback.distinct('kind', { bookingId: booking._id })
    : undefined

  res.json({
    data: {
      id: booking._id,
      workerId: booking.workerId?._id,
      customerId: booking.customerId?._id,
      workerName: booking.workerId?.name || 'Professional',
      customerName: booking.customerId?.name || 'Customer',
      // Return only the other party's number to customers/workers; admins may see both.
      customerPhone: canSeePartyPhones && (isWorker || isAdmin) ? (booking.customerId?.phone || '') : undefined,
      workerPhone: canSeePartyPhones && (isCustomer || isAdmin) ? (booking.workerId?.phone || '') : undefined,
      address: canSeePrivateContact ? booking.address : undefined,
      category: booking.categoryId?.name || 'Service',
      feePKR: booking.feePKR,
      scheduledAt: booking.scheduledAt,
      issue: booking.issue,
      status: booking.status,
      slotHeld: booking.slotHeld,
      overdue: isAwaitingDecisionPastStart(booking),
      feedbackKindsSubmitted,
      review: review ? {
        id: review._id,
        rating: review.rating,
        comment: review.comment,
        createdAt: review.createdAt,
      } : null,
      history: (booking.history || []).map(entry => ({
        status: entry.status,
        actorName: entry.actorId?.name || 'User',
        actorRole: entry.actorId?.role || '',
        time: entry.time,
      })),
      createdAt: booking.createdAt,
    },
  })
}

export async function updateBookingStatus(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Booking not found.' } })
  }

  const action = typeof req.body?.action === 'string' ? req.body.action.trim() : ''
  const rule = Object.hasOwn(TRANSITIONS, action) ? TRANSITIONS[action] : null
  if (!rule) {
    return res.status(400).json({ error: { code: 'INVALID_ACTION', message: 'Unsupported booking action.' } })
  }

  if (req.user.role !== rule.role) {
    return res.status(403).json({ error: { code: 'FORBIDDEN', message: 'You are not allowed to perform this action.' } })
  }

  const ownerFilter = rule.role === 'worker'
    ? { workerId: req.user._id }
    : { customerId: req.user._id }

  if (action === 'accept') {
    const profile = await WorkerProfile.findOne({ userId: req.user._id, approval: 'approved' }).select('_id').lean()
    if (!profile) {
      return res.status(403).json({
        error: { code: 'WORKER_NOT_APPROVED', message: 'Only approved workers can accept bookings.' },
      })
    }
  }

  const now = new Date()
  const condition = {
    _id: req.params.id,
    ...ownerFilter,
    status: { $in: rule.from },
  }

  if (rule.requireBeforeStart) condition.scheduledAt = { $gt: now }
  if (rule.requireStarted) condition.scheduledAt = { $lte: now }

  const update = {
    $set: {
      status: rule.to,
      ...(rule.releaseSlot ? { slotHeld: false } : {}),
    },
    $push: {
      history: { status: rule.to, actorId: req.user._id, time: now },
    },
  }

  // Atomic conditional update stops stale or duplicate actions from corrupting status/history.
  const updated = await Booking.findOneAndUpdate(condition, update, { returnDocument: 'after' })
    .populate('workerId', 'name')
    .populate('customerId', 'name')
    .populate('categoryId', 'name')
    .populate('history.actorId', 'name role')
    .lean()

  if (!updated) {
    const exists = await Booking.findOne({ _id: req.params.id, ...ownerFilter }).select('status scheduledAt').lean()
    if (!exists) {
      return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Booking not found.' } })
    }
    return res.status(409).json({
      error: {
        code: 'INVALID_TRANSITION',
        message: 'This action is no longer valid for the booking status or scheduled time.',
      },
    })
  }

  res.json({
    data: {
      id: updated._id,
      workerId: updated.workerId?._id,
      customerId: updated.customerId?._id,
      workerName: updated.workerId?.name || 'Professional',
      customerName: updated.customerId?.name || 'Customer',
      category: updated.categoryId?.name || 'Service',
      feePKR: updated.feePKR,
      scheduledAt: updated.scheduledAt,
      issue: updated.issue,
      status: updated.status,
      slotHeld: updated.slotHeld,
      overdue: isAwaitingDecisionPastStart(updated),
      history: (updated.history || []).map(entry => ({
        status: entry.status,
        actorName: entry.actorId?.name || 'User',
        actorRole: entry.actorId?.role || '',
        time: entry.time,
      })),
    },
  })
}
