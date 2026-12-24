// Return role-specific dashboard identity, booking counts and completed visit fee totals.
import Booking from '../models/Booking.js'
import User from '../models/User.js'
import WorkerProfile from '../models/WorkerProfile.js'

async function getBookingSummary(match) {
  const rows = await Booking.aggregate([
    { $match: match },
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 },
        feeSum: { $sum: '$feePKR' },
      },
    },
  ])

  const counts = {
    total: 0,
    pending: 0,
    awaiting_confirmation: 0,
    accepted: 0,
    in_progress: 0,
    completed: 0,
    rejected: 0,
    declined: 0,
    cancelled: 0,
  }
  let completedFeesPKR = 0

  for (const row of rows) {
    if (row._id in counts) counts[row._id] = row.count
    counts.total += row.count
    if (row._id === 'completed') completedFeesPKR = row.feeSum
  }

  return { counts, completedFeesPKR }
}

export async function getDashboard(req, res) {
  const { name, role } = req.user
  const data = { name, role }

  if (role === 'customer') {
    const { counts } = await getBookingSummary({ customerId: req.user._id })
    data.counts = counts
  }

  if (role === 'worker') {
    const profile = await WorkerProfile.findOne({ userId: req.user._id })
      .select('approval available rejectionReason')
      .lean()
    if (!profile) {
      return res.status(404).json({ error: { code: 'NO_PROFILE', message: 'Worker profile unavailable.' } })
    }
    const { counts, completedFeesPKR } = await getBookingSummary({ workerId: req.user._id })
    data.approval = profile.approval
    data.available = Boolean(profile.available)
    data.rejectionReason = profile.rejectionReason || ''
    data.counts = counts
    data.completedFeesPKR = completedFeesPKR
  }

  if (role === 'admin') {
    const [
      totalUsers,
      totalCustomers,
      totalWorkers,
      pendingWorkers,
      approvedWorkers,
      rejectedWorkers,
      bookingSummary,
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: 'customer' }),
      User.countDocuments({ role: 'worker' }),
      WorkerProfile.countDocuments({ approval: 'pending' }),
      WorkerProfile.countDocuments({ approval: 'approved' }),
      WorkerProfile.countDocuments({ approval: 'rejected' }),
      getBookingSummary({}),
    ])
    data.users = { total: totalUsers, customers: totalCustomers, workers: totalWorkers }
    data.workers = { pending: pendingWorkers, approved: approvedWorkers, rejected: rejectedWorkers }
    data.counts = bookingSummary.counts
    data.completedFeesPKR = bookingSummary.completedFeesPKR
  }

  res.set('Cache-Control', 'no-store')
  res.json({ data })
}
