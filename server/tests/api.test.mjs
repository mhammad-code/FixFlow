// Automated API verification matrix (FF-401) against the isolated fixflow_test database.
import test from 'node:test'
import assert from 'node:assert/strict'
import http from 'node:http'
import mongoose from 'mongoose'
import app from '../src/app.js'
import User from '../src/models/User.js'
import Category from '../src/models/Category.js'
import WorkerProfile from '../src/models/WorkerProfile.js'
import Booking from '../src/models/Booking.js'
import Review from '../src/models/Review.js'

const TEST_URI = process.env.TEST_MONGODB_URI || 'mongodb://127.0.0.1:27017/fixflow_test'
if (!TEST_URI.endsWith('_test')) {
  throw new Error(`Refusing to run destructive tests against non-test URI: ${TEST_URI}`)
}

process.env.JWT_SECRET = process.env.JWT_SECRET || 'fixflow_test_secret_at_least_32_characters_long_12345'
process.env.CLIENT_ORIGIN = 'http://127.0.0.1:5173'

let server
let baseUrl
let category

function extractCookie(res) {
  const header = res.headers.getSetCookie?.() || []
  return header.map(c => c.split(';')[0]).join('; ')
}

async function api(path, { method = 'GET', body, cookie } = {}) {
  const headers = { Origin: 'http://127.0.0.1:5173' }
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  if (cookie) headers.Cookie = cookie
  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  })
  const text = await res.text()
  const json = text ? JSON.parse(text) : null
  return { status: res.status, json, cookie: extractCookie(res) }
}

function nextFutureHourPKT(daysAhead = 2, hourPKT = 11) {
  const nowPKT = new Date(Date.now() + 5 * 60 * 60 * 1000)
  const dateStr = new Date(Date.parse(nowPKT.toISOString().slice(0, 10) + 'T00:00:00Z') + daysAhead * 86400000)
    .toISOString()
    .slice(0, 10)
  return `${dateStr}T${String(hourPKT).padStart(2, '0')}:00:00+05:00`
}

test.before(async () => {
  await mongoose.connect(TEST_URI)
  await Promise.all([User.init(), Category.init(), WorkerProfile.init(), Booking.init(), Review.init()])
  await Promise.all([
    User.deleteMany({}),
    Category.deleteMany({}),
    WorkerProfile.deleteMany({}),
    Booking.deleteMany({}),
    Review.deleteMany({}),
  ])
  category = await Category.create({ slug: 'plumbing', name: 'Plumber', iconKey: 'Wrench', active: true })
  server = http.createServer(app)
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve))
  const { port } = server.address()
  baseUrl = `http://127.0.0.1:${port}/api`
})

test.after(async () => {
  await Promise.all([
    User.deleteMany({}),
    Category.deleteMany({}),
    WorkerProfile.deleteMany({}),
    Booking.deleteMany({}),
    Review.deleteMany({}),
  ])
  if (server) await new Promise(resolve => server.close(resolve))
  await mongoose.disconnect()
})

test('FF-401 API matrix: auth, roles, approval, booking conflicts and reviews', async () => {
  // T01: Register duplicate email with different casing -> 409
  const c1 = await api('/auth/register', {
    method: 'POST',
    body: { name: 'Ali Customer', email: 'ali@test.example', password: 'password123', role: 'customer' },
  })
  assert.equal(c1.status, 201)
  const c1Dup = await api('/auth/register', {
    method: 'POST',
    body: { name: 'Ali Dup', email: 'ALI@test.example', password: 'password123', role: 'customer' },
  })
  assert.equal(c1Dup.status, 409)

  // Public admin signup must fail
  const badAdmin = await api('/auth/register', {
    method: 'POST',
    body: { name: 'Bad Admin', email: 'badadmin@test.example', password: 'password123', role: 'admin' },
  })
  assert.equal(badAdmin.status, 400)

  // Second customer for ownership & concurrency checks
  const c2 = await api('/auth/register', {
    method: 'POST',
    body: { name: 'Sara Customer', email: 'sara@test.example', password: 'password123', role: 'customer' },
  })
  assert.equal(c2.status, 201)

  // T02: Wrong password -> 401
  const badLogin = await api('/auth/login', {
    method: 'POST',
    body: { email: 'ali@test.example', password: 'wrongpassword' },
  })
  assert.equal(badLogin.status, 401)

  // T03: Non-admin cannot access admin endpoints
  const nonAdmin = await api('/admin/workers', { cookie: c1.cookie })
  assert.equal(nonAdmin.status, 403)
  const nonAdminUsers = await api('/admin/users', { cookie: c1.cookie })
  assert.equal(nonAdminUsers.status, 403)

  // Register worker (starts pending and unavailable)
  const w1 = await api('/auth/register', {
    method: 'POST',
    body: { name: 'Bilal Worker', email: 'bilal@test.example', password: 'password123', role: 'worker' },
  })
  assert.equal(w1.status, 201)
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

  // Complete worker profile (trying to pass approval: 'approved' must be ignored)
  const profUpdate = await api('/worker/profile', {
    method: 'PATCH',
    cookie: w1.cookie,
    body: {
      categorySlug: 'plumbing',
      city: 'Lahore',
      area: 'Gulberg',
      bio: 'Experienced plumber',
      experienceYears: 5,
      visitFeePKR: 900,
      availableWeekdays: [0, 1, 2, 3, 4, 5, 6],
      available: true,
      approval: 'approved',
    },
  })
  assert.equal(profUpdate.status, 200)
  assert.equal(profUpdate.json.data.approval, 'pending')

  // Seed admin directly in test DB and log in
  const adminUser = await api('/auth/register', {
    method: 'POST',
    body: { name: 'Test Admin', email: 'admin@test.example', password: 'password123', role: 'customer' },
  })
  await User.updateOne({ _id: adminUser.json.data.id }, { $set: { role: 'admin' } })
  const adminLogin = await api('/auth/login', {
    method: 'POST',
    body: { email: 'admin@test.example', password: 'password123' },
  })
  assert.equal(adminLogin.status, 200)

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

  // T05: Past/off-hour slot rejected
  const pastBook = await api('/bookings', {
    method: 'POST',
    cookie: c1.cookie,
    body: { workerId, scheduledAt: '2020-01-01T10:00:00+05:00', address: '123 Test Street', issue: 'Old date' },
  })
  assert.equal(pastBook.status, 400)

  // T06: Two concurrent bookings for the same worker & hour -> 1 success (201) + 1 conflict (409)
  const slotIso = nextFutureHourPKT(3, 12)
  const [r1, r2] = await Promise.all([
    api('/bookings', {
      method: 'POST',
      cookie: c1.cookie,
      body: { workerId, scheduledAt: slotIso, address: 'House 1 Test Block', issue: 'Kitchen sink leak' },
    }),
    api('/bookings', {
      method: 'POST',
      cookie: c2.cookie,
      body: { workerId, scheduledAt: slotIso, address: 'House 2 Test Block', issue: 'Bathroom tap leak' },
    }),
  ])
  const statuses = [r1.status, r2.status].sort()
  assert.deepEqual(statuses, [201, 409])
  const winningBooking = r1.status === 201 ? r1.json.data : r2.json.data
  const winnerCookie = r1.status === 201 ? c1.cookie : c2.cookie
  const loserCookie = r1.status === 201 ? c2.cookie : c1.cookie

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

  // T10: Second customer cannot read or cancel someone else's booking
  const otherRead = await api(`/bookings/${winningBooking.id}`, { cookie: loserCookie })
  assert.equal(otherRead.status, 404)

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

  // T11: Cannot review before completed; complete via past-start visit; then review once only
  const earlyReview = await api(`/bookings/${rebook.json.data.id}/review`, {
    method: 'POST',
    cookie: loserCookie,
    body: { rating: 5, comment: 'Too early review' },
  })
  assert.equal(earlyReview.status, 409)

  const pastStart = new Date(Date.now() - 2 * 60 * 60 * 1000)
  await Booking.updateOne({ _id: rebook.json.data.id }, { $set: { status: 'accepted', scheduledAt: pastStart } })
  const startRes = await api(`/bookings/${rebook.json.data.id}/status`, {
    method: 'PATCH',
    cookie: w1.cookie,
    body: { action: 'start' },
  })
  assert.equal(startRes.status, 200)
  const completeRes = await api(`/bookings/${rebook.json.data.id}/status`, {
    method: 'PATCH',
    cookie: w1.cookie,
    body: { action: 'complete' },
  })
  assert.equal(completeRes.status, 200)

  const reviewOk = await api(`/bookings/${rebook.json.data.id}/review`, {
    method: 'POST',
    cookie: loserCookie,
    body: { rating: 5, comment: 'Clean and punctual work!' },
  })
  assert.equal(reviewOk.status, 201)
  const reviewDup = await api(`/bookings/${rebook.json.data.id}/review`, {
    method: 'POST',
    cookie: loserCookie,
    body: { rating: 4, comment: 'Duplicate attempt' },
  })
  assert.equal(reviewDup.status, 409)

  // Verify aggregate rating appears on public worker profile
  const ratedWorker = await api(`/workers/${workerId}`)
  assert.equal(ratedWorker.json.data.reviewCount, 1)
  assert.equal(ratedWorker.json.data.rating, 5)
})
