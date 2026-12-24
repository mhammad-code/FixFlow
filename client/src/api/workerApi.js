// Request public worker cards, profile details and free visit slots through the shared API client.
import http from './http.js'

export async function getWorkers(paramsOrSignal, maybeSignal) {
  const isSignal = paramsOrSignal && typeof paramsOrSignal.aborted === 'boolean'
  const params = isSignal ? undefined : paramsOrSignal
  const signal = isSignal ? paramsOrSignal : maybeSignal
  const { data } = await getWorkerPage(params, signal)
  return data
}

export async function getWorkerPage(params, signal) {
  const response = await http.get('/workers', { params, signal })
  return response.data
}

export async function getWorker(id, signal) {
  const response = await http.get(`/workers/${encodeURIComponent(id)}`, { signal })
  return response.data.data
}

export async function getWorkerSlots(id, date, signal) {
  const response = await http.get(`/workers/${encodeURIComponent(id)}/slots`, {
    params: { date },
    signal,
  })
  return response.data.data
}

export async function getOwnWorkerProfile(signal) {
  const response = await http.get('/worker/profile', { signal })
  return response.data.data
}

export async function updateWorkerProfile(payload) {
  const response = await http.patch('/worker/profile', payload)
  return response.data.data
}

export async function uploadWorkerPhoto(photo) {
  const response = await http.put('/worker/profile/photo', photo, {
    headers: { 'Content-Type': photo.type },
  })
  return response.data.data
}
