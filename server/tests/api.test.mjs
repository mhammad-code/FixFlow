// Verify the FF-401 API cases against a disposable local database.
import test from 'node:test'
import assert from 'node:assert/strict'
import http from 'node:http'
import { randomUUID } from 'node:crypto'
import mongoose from 'mongoose'
import jwt from 'jsonwebtoken'
import sharp from 'sharp'
import app from '../src/app.js'
import User from '../src/models/User.js'
import Category from '../src/models/Category.js'
import WorkerProfile from '../src/models/WorkerProfile.js'
import Booking from '../src/models/Booking.js'
import Review from '../src/models/Review.js'
import BookingFeedback from '../src/models/BookingFeedback.js'

if (process.env.TEST_MONGODB_URI !== undefined) {
  throw new Error('Unset TEST_MONGODB_URI. Tests create their own database on local MongoDB.')
}

const testDatabaseName = `fixflow_test_${randomUUID().replaceAll('-', '')}`
const testOrigin = 'http://127.0.0.1:5173'
process.env.JWT_SECRET = randomUUID() + randomUUID()
process.env.CLIENT_ORIGIN = testOrigin

let server
let baseUrl
let ownsTestDatabase = false

function extractCookie(res) {
  const header = res.headers.getSetCookie?.() || []
  return header.map(c => c.split(';')[0]).join('; ')
}

async function api(path, { method = 'GET', body, cookie, contentType = 'application/json' } = {}) {
  const headers = { Origin: testOrigin }
  if (body !== undefined) headers['Content-Type'] = contentType
  if (cookie) headers.Cookie = cookie
  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: contentType === 'application/json' ? JSON.stringify(body) : body,
  })
  const responseType = res.headers.get('content-type') || ''
  const json = responseType.startsWith('application/json') ? await res.json() : null
  const image = responseType.startsWith('image/') ? Buffer.from(await res.arrayBuffer()) : null
  return { status: res.status, json, image, cookie: extractCookie(res) }
}

function nextFutureHourPKT(daysAhead = 2, hourPKT = 11) {
  const nowPKT = new Date(Date.now() + 5 * 60 * 60 * 1000)
  const dateStr = new Date(Date.parse(nowPKT.toISOString().slice(0, 10) + 'T00:00:00Z') + daysAhead * 86400000)
    .toISOString()
    .slice(0, 10)
  return `${dateStr}T${String(hourPKT).padStart(2, '0')}:00:00+05:00`
}

async function loginRegisteredAccount(registration) {
  assert.equal(registration.status, 201)
  assert.equal(registration.cookie, '')
  const session = await api('/auth/login', {
    method: 'POST',
    body: { email: registration.json.data.email, password: 'password123' },
  })
  assert.equal(session.status, 200)
  assert.ok(session.cookie)
  return session
}

test.before(async () => {
  // Disable automatic writes until the generated database is confirmed empty.
  await mongoose.connect('mongodb://127.0.0.1:27017', {
    dbName: testDatabaseName, autoCreate: false, autoIndex: false, serverSelectionTimeoutMS: 5000,
  })
  assert.equal(mongoose.connection.name, testDatabaseName)
  assert.equal((await mongoose.connection.db.listCollections().toArray()).length, 0)
  ownsTestDatabase = true
  for (const model of [User, Category, WorkerProfile, Booking, Review, BookingFeedback]) {
    await model.createCollection()
    await model.createIndexes()
  }
  await Category.create({ slug: 'plumbing', name: 'Plumber', iconKey: 'Wrench', active: true })
  server = http.createServer(app)
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve))
  const { port } = server.address()
  baseUrl = `http://127.0.0.1:${port}/api`
})

test.after(async () => {
  try {
    if (server) await new Promise(resolve => server.close(resolve))
    if (ownsTestDatabase && mongoose.connection.name === testDatabaseName) {
      await mongoose.connection.dropDatabase()
    }
  } finally {
    await mongoose.disconnect()
  }
})

test('FF-401 API matrix: auth, roles, approval, booking conflicts and reviews', async () => {
  const oversized = await api('/auth/register', { method: 'POST', body: { name: 'x'.repeat(17 * 1024) } })
  assert.equal(oversized.status, 413)
  assert.equal(oversized.json.error.code, 'PAYLOAD_TOO_LARGE')
  // T01: Register duplicate email with different casing -> 409
  const c1 = await loginRegisteredAccount(await api('/auth/register', {
    method: 'POST',
    body: { name: 'Ali Customer', email: 'ali@test.example', password: 'password123', phone: '03000000001', role: 'customer' },
  }))
  const c1Dup = await api('/auth/register', {
    method: 'POST',
    body: { name: 'Ali Dup', email: 'ALI@test.example', password: 'password123', phone: '03000000002', role: 'customer' },
  })
  assert.equal(c1Dup.status, 409)
  const malformedSignup = await api('/auth/register', {
    method: 'POST',
    body: { name: 'Invalid Email', email: 'invalid@gmail.9', password: 'password123', phone: '03000000003', role: 'worker' },
  })
  assert.equal(malformedSignup.status, 400)

  // Public admin signup must fail
  const badAdmin = await api('/auth/register', {
    method: 'POST',
    body: { name: 'Bad Admin', email: 'badadmin@test.example', password: 'password123', phone: '03000000004', role: 'admin' },
  })
  assert.equal(badAdmin.status, 400)

  // Second customer for ownership & concurrency checks
  const c2 = await loginRegisteredAccount(await api('/auth/register', {
    method: 'POST',
    body: { name: 'Sara Customer', email: 'sara@test.example', password: 'password123', phone: '03000000005', role: 'customer' },
  }))

  // T02: Wrong passwords and unknown accounts return the same failure.
  const badLogin = await api('/auth/login', {
    method: 'POST',
    body: { email: 'ali@test.example', password: 'wrongpassword' },
  })
  assert.equal(badLogin.status, 401)
  const missingAccount = await api('/auth/login', {
    method: 'POST',
    body: { email: 'missing@test.example', password: 'fixflow-public-non-account-placeholder' },
  })
  assert.equal(missingAccount.status, 401)
  assert.deepEqual(missingAccount.json, badLogin.json)
  assert.equal(missingAccount.cookie, '')
  const expiredToken = jwt.sign({ version: 0 }, process.env.JWT_SECRET, {
    subject: c1.json.data.id, audience: 'fixflow', expiresIn: -1, algorithm: 'HS256',
  })
  assert.equal((await api('/auth/me', { cookie: `fixflow=${expiredToken}` })).status, 401)
  assert.equal((await api('/auth/me', { cookie: c1.cookie })).status, 200)

  const personalDetails = await api('/users/me', {
    method: 'PATCH', cookie: c1.cookie, body: { phone: '03000000000' },
  })
  assert.equal(personalDetails.status, 200)
  assert.equal(personalDetails.json.data.phone, '03000000000')
  assert.equal((await api('/users/me', { cookie: c1.cookie })).json.data.phone, '03000000000')

  // T03: Non-admin cannot access admin endpoints
  const nonAdmin = await api('/admin/workers', { cookie: c1.cookie })
  assert.equal(nonAdmin.status, 403)
  const nonAdminUsers = await api('/admin/users', { cookie: c1.cookie })
  assert.equal(nonAdminUsers.status, 403)

  // Register worker (starts pending and unavailable)
  const w1 = await loginRegisteredAccount(await api('/auth/register', {
    method: 'POST',
    body: { name: 'Bilal Worker', email: 'bilal@test.example', password: 'password123', phone: '03000000006', role: 'worker' },
  }))
  const workerId = w1.json.data.id

  // T04: Pending worker is hidden from public endpoints and cannot be booked
  const hiddenWorker = await api(`/workers/${workerId}`)
  assert.equal(hiddenWorker.status, 404)
  const bookPending = await api('/bookings', {
    method: 'POST',
    cookie: c1.cookie,
    body: { workerId, scheduledAt: nextFutureHourPKT(2, 11), address: '123 Test Street', issue: 'Pipe leak test' },
  })
  assert.equal(bookPending.status, 404)

  // Check required fields, persist a fixture photo and complete the worker profile.
  const profileFields = {
    categorySlug: 'plumbing',
    city: 'Lahore',
    area: 'Gulberg',
    bio: 'Experienced plumber',
    experienceYears: 5,
    visitFeePKR: 900,
    availableWeekdays: [0, 1, 2, 3, 4, 5, 6],
    available: true,
    approval: 'approved',
  }
  const missingPhoto = await api('/worker/profile', {
    method: 'PATCH', cookie: w1.cookie, body: profileFields,
  })
  assert.equal(missingPhoto.status, 400)
  assert.equal(missingPhoto.json.error.code, 'INCOMPLETE_PROFILE')
  const photo = await sharp({ create: { width: 16, height: 16, channels: 3, background: 'black' } })
    .png().toBuffer()
  const upload = await api('/worker/profile/photo', {
    method: 'PUT', cookie: w1.cookie, body: photo, contentType: 'image/png',
  })
  assert.equal(upload.status, 200)
  const ownPhoto = await api('/worker/profile/photo', { cookie: w1.cookie })
  assert.equal(ownPhoto.status, 200)
  assert.equal((await sharp(ownPhoto.image).metadata()).format, 'jpeg')
  assert.equal((await api(`/workers/${workerId}/photo`)).status, 404)
  const profUpdate = await api('/worker/profile', {
    method: 'PATCH', cookie: w1.cookie, body: profileFields,
  })
  assert.equal(profUpdate.status, 200)
  assert.equal(profUpdate.json.data.approval, 'pending')

  // Seed admin directly in test DB and log in
  const adminUser = await api('/auth/register', {
    method: 'POST',
    body: { name: 'Test Admin', email: 'admin@test.example', password: 'password123', phone: '03000000007', role: 'customer' },
  })
  await User.updateOne({ _id: adminUser.json.data.id }, { $set: { role: 'admin' } })
  const adminLogin = await api('/auth/login', {
    method: 'POST',
    body: { email: 'admin@test.example', password: 'password123' },
  })
  assert.equal(adminLogin.status, 200)
  const otherWorker = await loginRegisteredAccount(await api('/auth/register', {
    method: 'POST',
    body: { name: 'Unassigned Worker', email: 'other-worker@test.example', password: 'password123', phone: '03000000008', role: 'worker' },
  }))
  const incompleteApproval = await api(`/admin/workers/${otherWorker.json.data.id}/approval`, {
    method: 'PATCH', cookie: adminLogin.cookie, body: { approval: 'approved' },
  })
  assert.equal(incompleteApproval.status, 400)
  assert.equal(incompleteApproval.json.error.code, 'INCOMPLETE_PROFILE')

  // Reject worker then resubmit then approve
  const rejectRes = await api(`/admin/workers/${workerId}/approval`, {
    method: 'PATCH',
    cookie: adminLogin.cookie,
    body: { approval: 'rejected', rejectionReason: 'Add clearer bio' },
  })
  assert.equal(rejectRes.status, 200)
  assert.equal(rejectRes.json.data.approval, 'rejected')

  const resubmitRes = await api('/worker/profile', {
    method: 'PATCH',
    cookie: w1.cookie,
    body: { bio: 'Licensed residential plumber with 5 years experience.', resubmit: true },
  })
  assert.equal(resubmitRes.status, 200)
  assert.equal(resubmitRes.json.data.approval, 'pending')

  const approveRes = await api(`/admin/workers/${workerId}/approval`, {
    method: 'PATCH',
    cookie: adminLogin.cookie,
    body: { approval: 'approved' },
  })
  assert.equal(approveRes.status, 200)
  assert.equal(approveRes.json.data.approval, 'approved')

  // Approved worker is now visible in public API
  const publicWorker = await api(`/workers/${workerId}`)
  assert.equal(publicWorker.status, 200)
  const publicPhoto = await api(`/workers/${workerId}/photo`)
  assert.equal(publicPhoto.status, 200)
  assert.deepEqual(publicPhoto.image, ownPhoto.image)

  // T05: Reject past, off-hour and out-of-range times without storing a booking.
  const unavailableDay = nextFutureHourPKT(3, 11)
  const weekday = new Date(unavailableDay.slice(0, 10)).getUTCDay()
  assert.equal((await api('/worker/profile', {
    method: 'PATCH', cookie: w1.cookie,
    body: { availableWeekdays: profileFields.availableWeekdays.filter(day => day !== weekday) },
  })).status, 200)
  const unavailableBooking = await api('/bookings', {
    method: 'POST', cookie: c1.cookie,
    body: { workerId, scheduledAt: unavailableDay, address: '123 Test Street', issue: 'Unavailable day' },
  })
  assert.equal(unavailableBooking.status, 400)
  assert.equal(unavailableBooking.json.error.code, 'DAY_UNAVAILABLE')
  const unavailableSlots = await api(`/workers/${workerId}/slots?date=${unavailableDay.slice(0, 10)}`)
  assert.equal(unavailableSlots.status, 200)
  assert.deepEqual(unavailableSlots.json.data.slots, [])
  const workingDate = nextFutureHourPKT(4, 11).slice(0, 10)
  const workingSlots = await api(`/workers/${workerId}/slots?date=${workingDate}`)
  assert.equal(workingSlots.status, 200)
  assert.equal(workingSlots.json.data.slots.length, 9)
  assert.equal((await api('/worker/profile', {
    method: 'PATCH', cookie: w1.cookie, body: { availableWeekdays: profileFields.availableWeekdays },
  })).status, 200)
  for (const scheduledAt of [
    '2020-01-01T10:00:00+05:00',
    nextFutureHourPKT(2, 11).replace(':00:00', ':30:00'),
    nextFutureHourPKT(2, 8),
    nextFutureHourPKT(16, 11),
  ]) {
    const invalidBooking = await api('/bookings', {
      method: 'POST', cookie: c1.cookie,
      body: { workerId, scheduledAt, address: '123 Test Street', issue: 'Invalid date' },
    })
    assert.equal(invalidBooking.status, 400)
  }
  assert.equal(await Booking.countDocuments(), 0)

  // T06: Two concurrent bookings for the same worker & hour -> 1 success (201) + 1 conflict (409)
  const slotIso = nextFutureHourPKT(3, 12)
  const [r1, r2] = await Promise.all([
    api('/bookings', {
      method: 'POST',
      cookie: c1.cookie,
      body: {
        workerId, scheduledAt: slotIso, address: 'House 1 Test Block',
        issue: 'Kitchen sink leak', customerId: c2.json.data.id,
      },
    }),
    api('/bookings', {
      method: 'POST',
      cookie: c2.cookie,
      body: {
        workerId, scheduledAt: slotIso, address: 'House 2 Test Block',
        issue: 'Bathroom tap leak', customerId: c1.json.data.id,
      },
    }),
  ])
  const statuses = [r1.status, r2.status].sort()
  assert.deepEqual(statuses, [201, 409])
  assert.equal(await Booking.countDocuments({ workerId, scheduledAt: new Date(slotIso) }), 1)
  const winningBooking = r1.status === 201 ? r1.json.data : r2.json.data
  const winnerCookie = r1.status === 201 ? c1.cookie : c2.cookie
  const loserCookie = r1.status === 201 ? c2.cookie : c1.cookie
  const storedBooking = await Booking.findById(winningBooking.id)
  assert.equal(String(storedBooking.customerId), r1.status === 201 ? c1.json.data.id : c2.json.data.id)

  // T08: Changing worker fee leaves existing booking fee snapshot untouched
  await api('/worker/profile', { method: 'PATCH', cookie: w1.cookie, body: { visitFeePKR: 1500 } })
  const detailAfterFeeChange = await api(`/bookings/${winningBooking.id}`, { cookie: winnerCookie })
  assert.equal(detailAfterFeeChange.json.data.feePKR, 900)

  // T09: Cannot complete a pending booking
  const badComplete = await api(`/bookings/${winningBooking.id}/status`, {
    method: 'PATCH',
    cookie: w1.cookie,
    body: { action: 'complete' },
  })
  assert.equal(badComplete.status, 409)

  // T10: Another customer or an unassigned worker cannot access the booking.
  const otherRead = await api(`/bookings/${winningBooking.id}`, { cookie: loserCookie })
  assert.equal(otherRead.status, 404)
  const otherCancel = await api(`/bookings/${winningBooking.id}/status`, {
    method: 'PATCH', cookie: loserCookie, body: { action: 'cancel' },
  })
  assert.equal(otherCancel.status, 404)
  const unrelatedRead = await api(`/bookings/${winningBooking.id}`, { cookie: otherWorker.cookie })
  assert.equal(unrelatedRead.status, 404)
  const unrelatedReject = await api(`/bookings/${winningBooking.id}/status`, {
    method: 'PATCH', cookie: otherWorker.cookie, body: { action: 'reject' },
  })
  assert.equal(unrelatedReject.status, 404)

  // T07: Cancel booking -> slot released -> loser can rebook the same hour
  const cancelRes = await api(`/bookings/${winningBooking.id}/status`, {
    method: 'PATCH',
    cookie: winnerCookie,
    body: { action: 'cancel' },
  })
  assert.equal(cancelRes.status, 200)
  assert.equal(cancelRes.json.data.status, 'cancelled')

  const rebook = await api('/bookings', {
    method: 'POST',
    cookie: loserCookie,
    body: { workerId, scheduledAt: slotIso, address: 'House 2 Test Block', issue: 'Rebooked tap leak' },
  })
  assert.equal(rebook.status, 201)

  function changeVisit(id, cookie, action) {
    return api(`/bookings/${id}/status`, { method: 'PATCH', cookie, body: { action } })
  }

  const declinedId = rebook.json.data.id
  const acceptedRequest = await changeVisit(declinedId, w1.cookie, 'accept')
  assert.equal(acceptedRequest.status, 200)
  assert.equal(acceptedRequest.json.data.status, 'awaiting_confirmation')
  assert.equal(acceptedRequest.json.data.slotHeld, true)
  assert.equal((await changeVisit(declinedId, loserCookie, 'cancel')).status, 409)
  assert.equal((await changeVisit(declinedId, winnerCookie, 'confirm')).status, 404)
  assert.equal((await changeVisit(declinedId, w1.cookie, 'confirm')).status, 403)
  assert.equal((await changeVisit(declinedId, w1.cookie, 'start')).status, 409)
  const awaiting = await api(`/bookings/${declinedId}`, { cookie: w1.cookie })
  assert.equal(awaiting.json.data.address, undefined)
  const declined = await changeVisit(declinedId, loserCookie, 'decline')
  assert.equal(declined.status, 200)
  assert.equal(declined.json.data.status, 'declined')
  assert.equal(declined.json.data.slotHeld, false)
  assert.equal((await changeVisit(declinedId, loserCookie, 'confirm')).status, 409)

  const nextVisit = await api('/bookings', {
    method: 'POST', cookie: loserCookie,
    body: { workerId, scheduledAt: slotIso, address: 'House 2 Test Block', issue: 'Visit after slot was released' },
  })
  assert.equal(nextVisit.status, 201)
  const confirmedId = nextVisit.json.data.id
  assert.equal((await changeVisit(confirmedId, w1.cookie, 'accept')).status, 200)
  const confirmed = await changeVisit(confirmedId, loserCookie, 'confirm')
  assert.equal(confirmed.status, 200)
  assert.equal(confirmed.json.data.status, 'accepted')
  assert.equal(confirmed.json.data.slotHeld, true)
  assert.deepEqual(confirmed.json.data.history.map(entry => entry.status), ['pending', 'awaiting_confirmation', 'accepted'])
  assert.equal((await changeVisit(confirmedId, loserCookie, 'cancel')).status, 409)
  assert.equal((await changeVisit(confirmedId, loserCookie, 'decline')).status, 409)
  assert.equal((await api(`/bookings/${confirmedId}`, { cookie: w1.cookie })).json.data.address, 'House 2 Test Block')

  // T11: Cannot review before completed; complete via past-start visit; then review once only
  const earlyReview = await api(`/bookings/${confirmedId}/review`, {
    method: 'POST',
    cookie: loserCookie,
    body: { rating: 5, comment: 'Too early review' },
  })
  assert.equal(earlyReview.status, 409)

  const pastStart = new Date(Date.now() - 2 * 60 * 60 * 1000)
  await Booking.updateOne({ _id: confirmedId }, { $set: { scheduledAt: pastStart } })
  const startRes = await api(`/bookings/${confirmedId}/status`, {
    method: 'PATCH',
    cookie: w1.cookie,
    body: { action: 'start' },
  })
  assert.equal(startRes.status, 200)
  const activeCancel = await api(`/bookings/${confirmedId}/status`, {
    method: 'PATCH', cookie: loserCookie, body: { action: 'cancel' },
  })
  assert.equal(activeCancel.status, 409)
  const completeRes = await api(`/bookings/${confirmedId}/status`, {
    method: 'PATCH',
    cookie: w1.cookie,
    body: { action: 'complete' },
  })
  assert.equal(completeRes.status, 200)

  const unauthorizedReview = await api(`/bookings/${confirmedId}/review`, {
    method: 'POST', cookie: winnerCookie, body: { rating: 5, comment: 'Not my visit' },
  })
  assert.equal(unauthorizedReview.status, 403)
  const invalidRating = await api(`/bookings/${confirmedId}/review`, {
    method: 'POST', cookie: loserCookie, body: { rating: 6, comment: 'Out of range' },
  })
  assert.equal(invalidRating.status, 400)

  const reviewOk = await api(`/bookings/${confirmedId}/review`, {
    method: 'POST',
    cookie: loserCookie,
    body: { rating: 5, comment: 'Clean and punctual work!' },
  })
  assert.equal(reviewOk.status, 201)
  const reviewDup = await api(`/bookings/${confirmedId}/review`, {
    method: 'POST',
    cookie: loserCookie,
    body: { rating: 4, comment: 'Duplicate attempt' },
  })
  assert.equal(reviewDup.status, 409)

  // Verify aggregate rating appears on public worker profile
  const ratedWorker = await api(`/workers/${workerId}`)
  assert.equal(ratedWorker.json.data.reviewCount, 1)
  assert.equal(ratedWorker.json.data.rating, 5)

  const feedbackPath = `/bookings/${confirmedId}/feedback`
  const complaint = { kind: 'complaint', message: 'Private test complaint for the admin queue.' }
  const submitFeedback = (cookie, body = complaint) => api(feedbackPath, { method: 'POST', cookie, body })
  assert.equal((await submitFeedback()).status, 401)
  assert.equal((await submitFeedback(w1.cookie)).status, 403)
  assert.equal((await submitFeedback(winnerCookie)).status, 404)
  assert.equal((await submitFeedback(loserCookie, { ...complaint, message: 'Short' })).status, 400)
  const feedbackResults = await Promise.all([submitFeedback(loserCookie), submitFeedback(loserCookie)])
  assert.deepEqual(feedbackResults.map(result => result.status).sort(), [201, 409])
  assert.equal((await submitFeedback(loserCookie, {
    kind: 'suggestion', message: 'Please clarify visit preparation in the booking details.',
  })).status, 201)
  assert.equal((await api('/admin/feedback', { cookie: loserCookie })).status, 403)
  assert.equal((await api('/admin/feedback', { cookie: w1.cookie })).status, 403)
  const staffFeedback = await api('/admin/feedback', { cookie: adminLogin.cookie })
  assert.equal(staffFeedback.status, 200)
  assert.equal(staffFeedback.json.data.length, 2)
  assert.ok(staffFeedback.json.data.every(item => item.bookingId === confirmedId))
  assert.ok(staffFeedback.json.data.some(item => item.message === complaint.message))
  const ownerDetails = await api(`/bookings/${confirmedId}`, { cookie: loserCookie })
  assert.deepEqual(ownerDetails.json.data.feedbackKindsSubmitted.sort(), ['complaint', 'suggestion'])
  const workerDetails = await api(`/bookings/${confirmedId}`, { cookie: w1.cookie })
  assert.equal(workerDetails.json.data.feedbackKindsSubmitted, undefined)
  assert.ok(!JSON.stringify(workerDetails.json.data).includes(complaint.message))

  const logout = await api('/auth/logout', { method: 'POST', cookie: c1.cookie })
  assert.equal(logout.status, 204)
  assert.equal((await api('/auth/me', { cookie: c1.cookie })).status, 401)
})
