// Store normalized worker portraits and serve them to authorized viewers.
import mongoose from 'mongoose'
import WorkerProfile from '../models/WorkerProfile.js'

const inputTypes = { jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp' }
const notFound = { error: { code: 'PHOTO_NOT_FOUND', message: 'Profile photo not found.' } }

export function profilePhotoUrl(path, updatedAt) {
  return updatedAt ? `${path}?v=${new Date(updatedAt).getTime()}` : null
}

export async function uploadWorkerPhoto(req, res) {
  const expectedType = req.is(Object.values(inputTypes))
  if (!expectedType || !Buffer.isBuffer(req.body) || !req.body.length) {
    return res.status(415).json({ error: { code: 'PHOTO_TYPE', message: 'Choose a JPG, PNG, or WebP photo.' } })
  }

  const { default: sharp } = await import('sharp')
  let photo
  try {
    const image = sharp(req.body, { limitInputPixels: 25_000_000 })
    const metadata = await image.metadata()
    if (inputTypes[metadata.format] !== expectedType || (metadata.pages ?? 1) > 1) {
      throw new Error('Unsupported photo format')
    }
    // Decode and re-encode to reject broken uploads and strip private metadata.
    photo = await image.rotate().resize(512, 512, { fit: 'inside', withoutEnlargement: true })
      .flatten({ background: '#ffffff' }).jpeg({ quality: 82 }).toBuffer()
  } catch {
    return res.status(400).json({ error: { code: 'INVALID_PHOTO', message: 'Choose a readable still photo under 25 megapixels.' } })
  }

  const photoUpdatedAt = new Date()
  const updated = await WorkerProfile.updateOne({ userId: req.user._id }, { $set: { photo, photoUpdatedAt } })
  if (!updated.matchedCount) return res.status(404).json(notFound)
  res.json({ data: { photoUrl: profilePhotoUrl('/api/worker/profile/photo', photoUpdatedAt) } })
}

async function sendWorkerPhoto(res, filter, isPublic = false) {
  const query = WorkerProfile.findOne({ ...filter, photoUpdatedAt: { $exists: true } }).select('+photo')
  if (isPublic) query.populate('userId', 'role').populate('categoryId', 'active')
  const profile = await query
  if (!profile?.photo?.length || (isPublic && (profile.userId?.role !== 'worker' || !profile.categoryId?.active))) {
    return res.status(404).json(notFound)
  }
  res.set('Cache-Control', 'no-store').set('X-Content-Type-Options', 'nosniff')
    .type('image/jpeg').send(Buffer.from(profile.photo))
}

export function getOwnWorkerPhoto(req, res) {
  return sendWorkerPhoto(res, { userId: req.user._id })
}

export function getPublicWorkerPhoto(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json(notFound)
  return sendWorkerPhoto(res, { userId: req.params.id, approval: 'approved', available: true }, true)
}

export function getAdminWorkerPhoto(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json(notFound)
  return sendWorkerPhoto(res, { userId: req.params.id })
}
