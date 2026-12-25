// Rank public worker profiles and expose approved details with free visit slots.
import mongoose from 'mongoose'
import WorkerProfile, { missingWorkerProfileFields } from '../models/WorkerProfile.js'
import User from '../models/User.js'
import Category from '../models/Category.js'
import Review from '../models/Review.js'
import Booking from '../models/Booking.js'
import { profilePhotoUrl } from './workerPhotoController.js'

const PKT_OFFSET_MS = 5 * 60 * 60 * 1000
const SAFE_IMAGE_RE = /^worker-[a-zA-Z0-9_-]+[.](jpg|jpeg|png|webp)$/

// Return today's YYYY-MM-DD date string in Asia/Karachi (UTC+5, no DST).
export function getKarachiDateString(date = new Date()) {
  return new Date(date.getTime() + PKT_OFFSET_MS).toISOString().slice(0, 10)
}

export function isWithinBookingWindow(dateString) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateString)) return false
  const todayStr = getKarachiDateString()
  const todayUtc = Date.parse(`${todayStr}T00:00:00.000Z`)
  const targetUtc = Date.parse(`${dateString}T00:00:00.000Z`)
  if (Number.isNaN(targetUtc)) return false
  const diffDays = (targetUtc - todayUtc) / (24 * 60 * 60 * 1000)
  return diffDays >= 0 && diffDays <= 13
}

export function getKarachiWeekday(dateString) {
  return new Date(`${dateString}T00:00:00.000Z`).getUTCDay()
}

export function buildSlotDate(dateString, hourPKT) {
  const padded = String(hourPKT).padStart(2, '0')
  return new Date(`${dateString}T${padded}:00:00+05:00`)
}

function safeImageKey(key) {
  return key && SAFE_IMAGE_RE.test(key) ? key : undefined
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

export async function listWorkers(req, res) {
  const q = typeof req.query.q === 'string' ? req.query.q.trim().slice(0, 80) : ''
  const category = typeof req.query.category === 'string' ? req.query.category.trim().toLowerCase() : ''
  const city = typeof req.query.city === 'string' ? req.query.city.trim().slice(0, 60) : ''
  const area = typeof req.query.area === 'string' ? req.query.area.trim().slice(0, 60) : ''
  const sortKey = typeof req.query.sort === 'string' ? req.query.sort : 'rating'

  const minRatingRaw = req.query.minRating !== undefined && req.query.minRating !== ''
    ? Number(req.query.minRating)
    : null
  const maxFeeRaw = req.query.maxFee !== undefined && req.query.maxFee !== ''
    ? Number(req.query.maxFee)
    : null

  const limit = Math.min(24, Math.max(1, Number.parseInt(req.query.limit, 10) || 12))
  const requestedPage = Number.parseInt(req.query.page, 10)
  const page = requestedPage > 0 && Number.isSafeInteger(requestedPage * limit) ? requestedPage : 1

  // The fixture prefix should not affect alphabetical ties in the demo.
  const sortName = WorkerProfile.db.name === 'fixflow_demo'
    ? { $replaceOne: { input: '$account.name', find: 'Demo ', replacement: '' } }
    : '$account.name'

  const profileMatch = { approval: 'approved', available: true }
  if (city) profileMatch.city = { $regex: new RegExp(escapeRegex(city), 'i') }
  if (area) profileMatch.area = { $regex: new RegExp(escapeRegex(area), 'i') }
  if (maxFeeRaw !== null && Number.isFinite(maxFeeRaw) && maxFeeRaw >= 0) {
    profileMatch.visitFeePKR = { $lte: maxFeeRaw }
  }

  const pipeline = [
    { $match: profileMatch },
    { $lookup: {
      from: User.collection.name, localField: 'userId', foreignField: '_id', as: 'account',
    } },
    { $unwind: '$account' },
    { $lookup: {
      from: Category.collection.name, localField: 'categoryId', foreignField: '_id', as: 'category',
    } },
    { $unwind: '$category' },
    { $match: { 'account.role': 'worker', 'category.active': true } },
  ]

  if (category) {
    pipeline.push({ $match: { 'category.slug': category } })
  }

  if (q) {
    const qRegex = new RegExp(escapeRegex(q), 'i')
    pipeline.push({
      $match: {
        $or: [
          { 'account.name': qRegex },
          { 'category.name': qRegex },
          { city: qRegex },
          { area: qRegex },
        ],
      },
    })
  }

  // Reviews reference the user account, not the profile document.
  pipeline.push({
    $lookup: {
      from: Review.collection.name, localField: 'userId', foreignField: 'workerId',
      pipeline: [{ $group: { _id: null, rating: { $avg: '$rating' }, count: { $sum: 1 } } }],
      as: 'stats',
    },
  })

  // Allow only public card fields. Keep unrated workers in the results.
  pipeline.push({
    $project: {
      _id: 0, id: '$userId', name: '$account.name', profession: '$category.name',
      categorySlug: '$category.slug',
      sortName, experienceYears: 1, area: 1, city: 1, visitFeePKR: 1,
      photoUpdatedAt: 1,
      imageKey: { $cond: [
        { $regexMatch: { input: { $ifNull: ['$imageKey', ''] }, regex: SAFE_IMAGE_RE } },
        '$imageKey',
        '$$REMOVE',
      ] },
      rating: { $ifNull: [{ $first: '$stats.rating' }, null] },
      reviewCount: { $ifNull: [{ $first: '$stats.count' }, 0] },
    },
  })

  if (minRatingRaw !== null && Number.isFinite(minRatingRaw) && minRatingRaw > 0) {
    pipeline.push({ $match: { rating: { $gte: minRatingRaw } } })
  }

  const sortStage = sortKey === 'fee_asc'
    ? { visitFeePKR: 1, sortName: 1, id: 1 }
    : sortKey === 'fee_desc'
      ? { visitFeePKR: -1, sortName: 1, id: 1 }
      : { rating: -1, reviewCount: -1, sortName: 1, id: 1 }

  pipeline.push(
    { $sort: sortStage },
    {
      $facet: {
        items: [{ $skip: (page - 1) * limit }, { $limit: limit }, { $unset: 'sortName' }],
        total: [{ $count: 'count' }],
      },
    },
  )

  // Bound the database work of a public directory search.
  const [result] = await WorkerProfile.aggregate(pipeline).option({ maxTimeMS: 5000 })
  const workers = result?.items || []
  const total = result?.total?.[0]?.count || 0

  res.json({
    data: workers.map(({ photoUpdatedAt, ...worker }) => ({
      ...worker,
      photoUrl: profilePhotoUrl(`/api/workers/${worker.id}/photo`, photoUpdatedAt),
    })),
    meta: { page, limit, total, pages: Math.max(1, Math.ceil(total / limit)) },
  })
}

export async function getWorker(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Professional not found.' } })
  }

  const userId = new mongoose.Types.ObjectId(req.params.id)
  const profile = await WorkerProfile.findOne({ userId, approval: 'approved', available: true })
    .populate('userId', 'name role')
    .populate('categoryId', 'name slug active')
    .lean()

  if (!profile || profile.userId?.role !== 'worker' || !profile.categoryId?.active) {
    return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Professional not found.' } })
  }

  const [stats] = await Review.aggregate([
    { $match: { workerId: userId } },
    { $group: { _id: null, rating: { $avg: '$rating' }, count: { $sum: 1 } } },
  ])

  const reviews = await Review.find({ workerId: userId })
    .sort({ createdAt: -1 })
    .limit(10)
    .populate('customerId', 'name')
    .lean()

  res.json({
    data: {
      id: profile.userId._id,
      name: profile.userId.name,
      profession: profile.categoryId.name,
      categorySlug: profile.categoryId.slug,
      experienceYears: profile.experienceYears,
      city: profile.city,
      area: profile.area,
      bio: profile.bio || '',
      visitFeePKR: profile.visitFeePKR,
      availableWeekdays: profile.availableWeekdays || [],
      imageKey: safeImageKey(profile.imageKey),
      photoUrl: profilePhotoUrl(`/api/workers/${userId}/photo`, profile.photoUpdatedAt),
      rating: stats ? stats.rating : null,
      reviewCount: stats ? stats.count : 0,
      reviews: reviews.map(item => ({
        id: item._id,
        rating: item.rating,
        comment: item.comment,
        customerName: item.customerId?.name || 'Customer',
        createdAt: item.createdAt,
      })),
    },
  })
}

export async function getSlots(req, res) {
  const { id } = req.params
  const dateString = String(req.query.date || '')

  if (!mongoose.isValidObjectId(id)) {
    return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Professional not found.' } })
  }
  if (!isWithinBookingWindow(dateString)) {
    return res.status(400).json({
      error: { code: 'INVALID_DATE', message: 'Choose a date within the next 14 days.' },
    })
  }

  const userId = new mongoose.Types.ObjectId(id)
  const profile = await WorkerProfile.findOne({ userId, approval: 'approved', available: true })
    .populate('userId', 'role')
    .populate('categoryId', 'active')
    .lean()

  if (!profile || profile.userId?.role !== 'worker' || !profile.categoryId?.active) {
    return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Professional not found.' } })
  }

  const weekday = getKarachiWeekday(dateString)
  if (!Array.isArray(profile.availableWeekdays) || !profile.availableWeekdays.includes(weekday)) {
    return res.json({ data: { date: dateString, slots: [] } })
  }

  const dayStart = new Date(`${dateString}T00:00:00+05:00`)
  const dayEnd = new Date(dayStart.getTime() + 24 * 60 * 60 * 1000)

  const heldBookings = await Booking.find({
    workerId: userId,
    slotHeld: true,
    scheduledAt: { $gte: dayStart, $lt: dayEnd },
  }).select('scheduledAt').lean()

  const takenTimes = new Set(heldBookings.map(b => b.scheduledAt.getTime()))
  const now = Date.now()
  const slots = []

  // Visits start on the hour from 09:00 through 17:00 Pakistan time.
  for (let hour = 9; hour <= 17; hour++) {
    const slotDate = buildSlotDate(dateString, hour)
    if (slotDate.getTime() <= now) continue
    if (takenTimes.has(slotDate.getTime())) continue
    slots.push({
      scheduledAt: slotDate.toISOString(),
      label: `${String(hour).padStart(2, '0')}:00`,
    })
  }

  res.json({ data: { date: dateString, slots } })
}

export async function getOwnWorkerProfile(req, res) {
  const profile = await WorkerProfile.findOne({ userId: req.user._id })
    .populate('categoryId', 'name slug')
    .lean()

  if (!profile) {
    return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Worker profile not found.' } })
  }

  res.json({
    data: {
      id: profile._id,
      categoryId: profile.categoryId?._id || '',
      categoryName: profile.categoryId?.name || '',
      categorySlug: profile.categoryId?.slug || '',
      city: profile.city || '',
      area: profile.area || '',
      bio: profile.bio || '',
      experienceYears: profile.experienceYears ?? 0,
      visitFeePKR: profile.visitFeePKR ?? null,
      availableWeekdays: profile.availableWeekdays || [],
      available: Boolean(profile.available),
      approval: profile.approval,
      rejectionReason: profile.rejectionReason || '',
      photoUrl: profilePhotoUrl('/api/worker/profile/photo', profile.photoUpdatedAt),
    },
  })
}

export async function updateWorkerProfile(req, res) {
  const {
    categoryId,
    categorySlug,
    city,
    area,
    bio,
    experienceYears,
    visitFeePKR,
    availableWeekdays,
    available,
    resubmit,
  } = req.body || {}

  const existing = await WorkerProfile.findOne({ userId: req.user._id })
  if (!existing) {
    return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Worker profile not found.' } })
  }

  const updates = {}

  if (categorySlug !== undefined) {
    const slug = typeof categorySlug === 'string' ? categorySlug.trim().toLowerCase() : ''
    const category = slug ? await Category.findOne({ slug, active: true }).select('_id').lean() : null
    if (!category) {
      return res.status(400).json({ error: { code: 'INVALID_CATEGORY', message: 'Choose an active service category.' } })
    }
    updates.categoryId = category._id
  } else if (categoryId !== undefined) {
    if (!mongoose.isValidObjectId(categoryId)) {
      return res.status(400).json({ error: { code: 'INVALID_CATEGORY', message: 'Choose a valid service category.' } })
    }
    const category = await Category.findOne({ _id: categoryId, active: true }).select('_id').lean()
    if (!category) {
      return res.status(400).json({ error: { code: 'INVALID_CATEGORY', message: 'Choose an active service category.' } })
    }
    updates.categoryId = category._id
  }

  if (city !== undefined) {
    const trimmed = typeof city === 'string' ? city.trim() : ''
    if (trimmed.length > 60) {
      return res.status(400).json({ error: { code: 'INVALID_CITY', message: 'City must be 60 characters or fewer.' } })
    }
    updates.city = trimmed
  }

  if (area !== undefined) {
    const trimmed = typeof area === 'string' ? area.trim() : ''
    if (trimmed.length > 80) {
      return res.status(400).json({ error: { code: 'INVALID_AREA', message: 'Area must be 80 characters or fewer.' } })
    }
    updates.area = trimmed
  }

  if (bio !== undefined) {
    const trimmed = typeof bio === 'string' ? bio.trim() : ''
    if (trimmed.length > 600) {
      return res.status(400).json({ error: { code: 'INVALID_BIO', message: 'Bio must be 600 characters or fewer.' } })
    }
    updates.bio = trimmed
  }

  if (experienceYears !== undefined) {
    const value = Number(experienceYears)
    if (!Number.isInteger(value) || value < 0 || value > 60) {
      return res.status(400).json({ error: { code: 'INVALID_EXPERIENCE', message: 'Experience must be a whole number from 0 to 60.' } })
    }
    updates.experienceYears = value
  }

  if (visitFeePKR !== undefined) {
    const isFee = typeof visitFeePKR === 'number' || (typeof visitFeePKR === 'string' && visitFeePKR.trim())
    const value = isFee ? Number(visitFeePKR) : NaN
    if (!Number.isFinite(value) || value < 0 || value > 100000) {
      return res.status(400).json({ error: { code: 'INVALID_FEE', message: 'Visit fee must be between 0 and 100000 PKR.' } })
    }
    updates.visitFeePKR = Math.round(value)
  }

  if (availableWeekdays !== undefined) {
    if (!Array.isArray(availableWeekdays)) {
      return res.status(400).json({ error: { code: 'INVALID_WEEKDAYS', message: 'Choose valid working days.' } })
    }
    const cleanDays = [...new Set(availableWeekdays.map(Number))]
    if (cleanDays.some(day => !Number.isInteger(day) || day < 0 || day > 6)) {
      return res.status(400).json({ error: { code: 'INVALID_WEEKDAYS', message: 'Working days must be Sunday (0) through Saturday (6).' } })
    }
    updates.availableWeekdays = cleanDays.sort((a, b) => a - b)
  }

  if (available !== undefined) {
    if (typeof available !== 'boolean') {
      return res.status(400).json({ error: { code: 'INVALID_AVAILABILITY', message: 'Availability must be true or false.' } })
    }
    // Changing availability never deletes existing bookings; it only controls new slots.
    updates.available = available
  }

  // Check the resulting profile so a partial update cannot clear a required field.
  const availabilityOnly = Object.keys(req.body || {}).length === 1 && updates.available !== undefined
  if (!availabilityOnly) {
    const missing = missingWorkerProfileFields({ ...existing.toObject(), ...updates })
    if (missing.length) {
      return res.status(400).json({
        error: { code: 'INCOMPLETE_PROFILE', message: `Complete the required fields before saving: ${missing.join(', ')}.` },
      })
    }
  }

  // Only rejected workers can explicitly resubmit back to pending. Never accept approval directly.
  if (resubmit === true && existing.approval === 'rejected') {
    updates.approval = 'pending'
    updates.rejectionReason = ''
  }

  const updated = await WorkerProfile.findOneAndUpdate(
    { userId: req.user._id },
    { $set: updates },
    { returnDocument: 'after', runValidators: true },
  ).populate('categoryId', 'name slug').lean()

  res.json({
    data: {
      id: updated._id,
      categoryId: updated.categoryId?._id || '',
      categoryName: updated.categoryId?.name || '',
      categorySlug: updated.categoryId?.slug || '',
      city: updated.city || '',
      area: updated.area || '',
      bio: updated.bio || '',
      experienceYears: updated.experienceYears ?? 0,
      visitFeePKR: updated.visitFeePKR ?? null,
      availableWeekdays: updated.availableWeekdays || [],
      available: Boolean(updated.available),
      approval: updated.approval,
      rejectionReason: updated.rejectionReason || '',
      photoUrl: profilePhotoUrl('/api/worker/profile/photo', updated.photoUpdatedAt),
    },
  })
}
