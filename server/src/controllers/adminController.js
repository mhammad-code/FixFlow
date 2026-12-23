// Let administrators review worker applications and approve or reject profiles.
import mongoose from 'mongoose'
import User from '../models/User.js'
import WorkerProfile, { missingWorkerProfileFields } from '../models/WorkerProfile.js'
import { profilePhotoUrl } from './workerPhotoController.js'

const ALLOWED_APPROVALS = ['pending', 'approved', 'rejected']

function isProfileComplete(profile) {
  return missingWorkerProfileFields(profile).length === 0
}

export async function listAdminWorkers(req, res) {
  const approvalQuery = typeof req.query.approval === 'string' ? req.query.approval.trim() : ''
  const filter = {}
  if (approvalQuery && ALLOWED_APPROVALS.includes(approvalQuery)) {
    filter.approval = approvalQuery
  }

  const profiles = await WorkerProfile.find(filter)
    .sort({ updatedAt: -1 })
    .populate('userId', 'name email role')
    .populate('categoryId', 'name slug')
    .lean()

  res.json({
    data: profiles
      .filter(profile => profile.userId?.role === 'worker')
      .map(profile => ({
        id: profile.userId._id,
        name: profile.userId.name,
        email: profile.userId.email,
        profession: profile.categoryId?.name || '',
        city: profile.city || '',
        area: profile.area || '',
        bio: profile.bio || '',
        experienceYears: profile.experienceYears ?? null,
        visitFeePKR: profile.visitFeePKR ?? null,
        availableWeekdays: profile.availableWeekdays || [],
        available: Boolean(profile.available),
        approval: profile.approval,
        rejectionReason: profile.rejectionReason || '',
        complete: isProfileComplete(profile),
        photoUrl: profilePhotoUrl(`/api/admin/workers/${profile.userId._id}/photo`, profile.photoUpdatedAt),
        updatedAt: profile.updatedAt,
      })),
  })
}

export async function updateApproval(req, res) {
  const { id } = req.params
  if (!mongoose.isValidObjectId(id)) {
    return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Worker application not found.' } })
  }

  const { approval, rejectionReason } = req.body || {}
  if (approval !== 'approved' && approval !== 'rejected') {
    return res.status(400).json({
      error: { code: 'INVALID_APPROVAL', message: 'Decision must be approved or rejected.' },
    })
  }

  const profile = await WorkerProfile.findOne({ userId: id })
  if (!profile) {
    return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Worker application not found.' } })
  }

  if (approval === 'approved') {
    if (!isProfileComplete(profile)) {
      return res.status(400).json({
        error: {
          code: 'INCOMPLETE_PROFILE',
          message: 'Worker must upload a profile photo and set their service category, city, area, visit fee and working days before approval.',
        },
      })
    }
    profile.approval = 'approved'
    profile.rejectionReason = ''
    profile.available = true
  } else {
    const reason = typeof rejectionReason === 'string' ? rejectionReason.trim() : ''
    if (reason.length < 3 || reason.length > 300) {
      return res.status(400).json({
        error: {
          code: 'REASON_REQUIRED',
          message: 'Provide a short rejection reason (3 to 300 characters).',
        },
      })
    }
    profile.approval = 'rejected'
    profile.rejectionReason = reason
    profile.available = false
  }

  await profile.save()
  await profile.populate('userId', 'name email')
  await profile.populate('categoryId', 'name')

  res.json({
    data: {
      id: profile.userId._id,
      name: profile.userId.name,
      email: profile.userId.email,
      profession: profile.categoryId?.name || '',
      city: profile.city || '',
      area: profile.area || '',
      available: Boolean(profile.available),
      approval: profile.approval,
      rejectionReason: profile.rejectionReason || '',
      complete: isProfileComplete(profile),
    },
  })
}

export async function listAdminUsers(req, res) {
  const allowedRoles = ['customer', 'worker', 'admin']
  const roleQuery = typeof req.query.role === 'string' ? req.query.role.trim() : ''
  const filter = roleQuery && allowedRoles.includes(roleQuery) ? { role: roleQuery } : {}

  const users = await User.find(filter)
    .sort({ createdAt: -1 })
    .limit(100)
    .select('name email role createdAt')
    .lean()

  res.json({
    data: users.map(u => ({
      id: u._id,
      name: u.name,
      email: u.email,
      role: u.role,
      createdAt: u.createdAt,
    })),
  })
}
