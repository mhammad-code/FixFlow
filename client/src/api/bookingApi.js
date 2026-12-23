// Send booking creation and listing requests through the shared API client.
import http from './http.js'

export async function createBooking(payload) {
  const response = await http.post('/bookings', payload)
  return response.data.data
}

export async function listBookings(signal) {
  const response = await http.get('/bookings', { signal })
  return response.data.data
}
