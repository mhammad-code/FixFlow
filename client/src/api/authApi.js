// Keep account requests and safe error messages in one place.
import http from './http.js'

export async function registerAccount(fields) {
  const response = await http.post('/auth/register', fields)
  return response.data.data
}

export async function loginAccount(credentials) {
  const response = await http.post('/auth/login', credentials)
  return response.data.data
}

export async function requestPasswordReset(email) {
  const response = await http.post('/auth/forgot-password', { email })
  return response.data.data.message
}

export async function resetPassword(token, password) {
  await http.post('/auth/reset-password', { token, password })
}

export async function resendEmailVerification(email) {
  const response = await http.post('/auth/resend-verification', { email })
  return response.data.data.message
}

export async function verifyEmail(token, password) {
  await http.post('/auth/verify-email', { token, password })
}

export async function getSession() {
  try {
    const response = await http.get('/auth/me')
    return response.data.data
  } catch (error) {
    if (error.response?.status === 401) return null
    throw error
  }
}

export async function logoutAccount() {
  try {
    await http.post('/auth/logout')
  } catch (error) {
    if (error.response?.status !== 401) throw error
  }
}

export function authMessage(error) {
  return error.response?.data?.error?.message || 'Unable to reach FixFlow. Please try again.'
}
