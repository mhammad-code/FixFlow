// Add missing fictional accounts and visits to the isolated local demo database.
import bcrypt from 'bcrypt'
import mongoose from 'mongoose'
import { connectDatabase } from '../config/db.js'
import User from '../models/User.js'
import Category from '../models/Category.js'
import WorkerProfile from '../models/WorkerProfile.js'
import Booking from '../models/Booking.js'

const services = [
  ['electrical', 'Electrician', 'Zap'],
  ['plumbing', 'Plumber', 'Wrench'],
  ['ac-repair', 'AC Repair', 'Snowflake'],
  ['carpentry', 'Carpenter', 'Hammer'],
  ['painting', 'Painter', 'PaintRoller'],
  ['cleaning', 'Cleaning', 'Sparkles'],
]

function checkDemoSettings() {
  const uri = process.env.DEMO_MONGODB_URI
  if (process.env.NODE_ENV === 'production' || uri !== 'mongodb://127.0.0.1:27017/fixflow_demo') {
    throw new Error('Seed requires the local fixflow_demo database outside production.')
  }
  for (const role of ['ADMIN', 'CUSTOMER', 'WORKER']) {
    const key = 'DEMO_' + role + '_PASSWORD'
    if (!process.env[key]?.trim() || Buffer.byteLength(process.env[key]) > 72) {
      throw new Error('Set ' + key + ' in server/.env (up to 72 bytes).')
    }
  }
  return uri
}

// Rename only these original fictional fixtures. Keep custom names on repeat runs.
const originalWorkerNames = {
  electrical: 'Demo Ali',
  plumbing: 'Demo Bilal',
  carpentry: 'Demo Hasan',
}

async function seedUser(alias, name, role) {
  const email = alias + '@fixflow.example'
  const existing = await User.findOne({ email })
  if (existing) {
    if (existing.role !== role) throw new Error('Demo account role conflict: ' + alias)
    if (role === 'worker' && existing.name === originalWorkerNames[alias]) {
      await User.updateOne({ _id: existing._id, email, role, name: existing.name }, { $set: { name } })
    }
    return existing
  }

  const password = process.env['DEMO_' + role.toUpperCase() + '_PASSWORD']
  const passwordHash = await bcrypt.hash(password, 12)
  return User.create({ name, email, role, passwordHash })
}

async function seedWorker(slug, name, area, fee, approval = 'approved') {
  const category = await Category.findOne({ slug })
  const alias = approval === 'pending' ? 'applicant' : slug
  const worker = await seedUser(alias, name, 'worker')
  const existing = await WorkerProfile.findOne({ userId: worker._id })
  if (existing) return existing

  return WorkerProfile.create({
    userId: worker._id,
    categoryId: category._id,
    city: 'Lahore',
    area,
    bio: 'Demo profile for ' + category.name + ' service.',
    experienceYears: 3,
    visitFeePKR: fee,
    availableWeekdays: [0, 1, 2, 3, 4, 5, 6],
    available: approval === 'approved',
    approval,
  })
}

async function seedAcceptedVisit(customer, plumber) {
  // A fixed demo ID prevents a second visit when the seed runs on another day.
  const visitId = 'ff1020000000000000000001'
  if (await Booking.exists({ _id: visitId })) return

  // Yesterday at noon in Lahore is 07:00 UTC, even just after local midnight.
  const scheduledAt = new Date(Date.now() + 5 * 60 * 60 * 1000)
  scheduledAt.setUTCDate(scheduledAt.getUTCDate() - 1)
  scheduledAt.setUTCHours(7, 0, 0, 0)
  const requestedAt = new Date(scheduledAt.getTime() - 2 * 60 * 60 * 1000)
  const acceptedAt = new Date(scheduledAt.getTime() - 60 * 60 * 1000)

  await Booking.create({
    _id: visitId,
    customerId: customer._id,
    workerId: plumber.userId,
    categoryId: plumber.categoryId,
    feePKR: plumber.visitFeePKR,
    scheduledAt,
    address: 'Demo House 1, Example Lane, Lahore',
    issue: 'Demo visit for a leaking tap',
    status: 'accepted',
    history: [
      { status: 'pending', actorId: customer._id, time: requestedAt },
      { status: 'accepted', actorId: plumber.userId, time: acceptedAt },
    ],
    createdAt: requestedAt,
    updatedAt: acceptedAt,
  })
}

async function seedDemo() {
  await connectDatabase(checkDemoSettings())
  for (const [slug, name, iconKey] of services) {
    if (!await Category.exists({ slug })) await Category.create({ slug, name, iconKey })
  }

  await seedUser('admin', 'Demo Admin', 'admin')
  const customer = await seedUser('customer1', 'Demo Sana', 'customer')
  await seedUser('customer2', 'Demo Umar', 'customer')
  await seedWorker('electrical', 'Ali Raza', 'Model Town', 800)
  const plumber = await seedWorker('plumbing', 'Bilal Ahmed', 'Gulberg', 900)
  await seedWorker('ac-repair', 'Demo Noor', 'Johar Town', 1200)
  await seedWorker('carpentry', 'Hassan Khan', 'Garden Town', 950)
  await seedWorker('painting', 'Demo Sara', 'Iqbal Town', 750)
  await seedWorker('cleaning', 'Demo Hina', 'Faisal Town', 700)
  await seedWorker('electrical', 'Demo Zain', 'Cantt', 850, 'pending')
  await seedAcceptedVisit(customer, plumber)
  console.log('fixflow_demo seed finished. Existing IDs and booking history were preserved.')
}

seedDemo()
  .catch((error) => {
    console.error('Seed failed:', error.name === 'Error' ? error.message : error.name)
    process.exitCode = 1
  })
  .finally(() => mongoose.disconnect())
