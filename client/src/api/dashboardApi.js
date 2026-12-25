// Ask Express to verify the requested dashboard and load its account details.
import http from './http.js'

export async function getDashboard(role, signal) {
  const response = await http.get('/dashboard', { params: { role }, signal })
  return response.data.data
}
