// Fetch active categories through the shared API client.
import http from './http.js'

export async function getCategories(signal) {
  const response = await http.get('/categories', { signal })
  return response.data.data
}
