// Send booking creation, listing, detail and status transition requests through the shared API client.
import http from './http.js'

export async function createBooking(payload) {
  const response = await http.post('/bookings', payload)
  return response.data.data
}

export async function listBookings(paramsOrSignal, maybeSignal) {
  const isSignal = paramsOrSignal && typeof paramsOrSignal.aborted === 'boolean'
  const params = isSignal ? undefined : paramsOrSignal
  const signal = isSignal ? paramsOrSignal : maybeSignal
  const response = await http.get('/bookings', { params, signal })
  return response.data.data
}

export async function getBooking(id, signal) {
  const response = await http.get(`/bookings/${encodeURIComponent(id)}`, { signal })
  return response.data.data
}

export async function updateBookingStatus(id, action) {
  const response = await http.patch(`/bookings/${encodeURIComponent(id)}/status`, { action })
  return response.data.data
}

export async function sendBookingFeedback(id, feedback) {
  const response = await http.post(`/bookings/${encodeURIComponent(id)}/feedback`, feedback)
  return response.data.data
}
