// Read and update the signed-in user's personal details through the shared API client.
import http from './http.js'

export async function getMyProfile(signal) {
  const response = await http.get('/users/me', { signal })
  return response.data.data
}

export async function updateMyProfile(payload) {
  const response = await http.patch('/users/me', payload)
  return response.data.data
}
