// Create validated customer bookings and return role-scoped booking lists.
import mongoose from 'mongoose'
import Booking from '../models/Booking.js'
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

  const bookings = await Booking.find(filter)
    .sort({ scheduledAt: -1 })
    .limit(50)
    .populate('workerId', 'name')
    .populate('customerId', 'name')
    .populate('categoryId', 'name')
    .lean()

  res.json({
    data: bookings.map(item => ({
      id: item._id,
      workerId: item.workerId?._id,
      workerName: item.workerId?.name || 'Professional',
      customerName: item.customerId?.name || 'Customer',
      category: item.categoryId?.name || 'Service',
      feePKR: item.feePKR,
      scheduledAt: item.scheduledAt,
      issue: item.issue,
      status: item.status,
      createdAt: item.createdAt,
    })),
  })
}
