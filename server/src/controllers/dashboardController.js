// Return the signed-in account's dashboard identity and worker approval state.
import WorkerProfile from '../models/WorkerProfile.js'

export async function getDashboard(req, res) {
  const { name, role } = req.user
  const data = { name, role }
  if (role === 'worker') {
    const profile = await WorkerProfile.findOne({ userId: req.user._id }).select('approval')
    if (!profile) {
      return res.status(404).json({ error: { code: 'NO_PROFILE', message: 'Worker profile unavailable.' } })
    }
    data.approval = profile.approval
  }
  res.set('Cache-Control', 'no-store')
  res.json({ data })
}
