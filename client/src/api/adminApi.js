// Send admin worker review, approval and user directory requests through the shared API client.
import http from './http.js'

export async function getAdminWorkers(approval, signal) {
  const params = approval ? { approval } : undefined
  const response = await http.get('/admin/workers', { params, signal })
  return response.data.data
}

export async function getAdminUsers(role, signal) {
  const params = role ? { role } : undefined
  const response = await http.get('/admin/users', { params, signal })
  return response.data.data
}

export async function getAdminFeedback(signal) {
  const response = await http.get('/admin/feedback', { signal })
  return response.data.data
}

export async function updateWorkerApproval(workerId, payload) {
  const response = await http.patch(`/admin/workers/${encodeURIComponent(workerId)}/approval`, payload)
  return response.data.data
}
