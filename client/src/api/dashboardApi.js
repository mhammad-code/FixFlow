// Ask Express to verify the requested dashboard and load its account details.
import http from './http.js'

export async function getDashboard(role) {
  const response = await http.get('/dashboard', { params: { role } })
  return response.data.data
}
