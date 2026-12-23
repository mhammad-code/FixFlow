// Submit a customer review for a completed booking through the shared API client.
import http from './http.js'

export async function createReview(bookingId, payload) {
  const response = await http.post(`/bookings/${encodeURIComponent(bookingId)}/review`, payload)
  return response.data.data
}
