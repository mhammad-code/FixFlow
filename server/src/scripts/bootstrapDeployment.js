// Provision the service catalog and first admin in an explicitly named deployment database.
import bcrypt from 'bcrypt'
import mongoose from 'mongoose'
import { connectDatabase } from '../config/db.js'
import User from '../models/User.js'
import { seedCategories } from './seedCategories.js'

// A fixed first-admin ID prevents two concurrent bootstrap runs from creating different admins.
const FIRST_ADMIN_ID = 'ff0000000000000000000001'

function readBootstrapSettings() {
  const { MONGODB_URI: uri, BOOTSTRAP_ADMIN_PASSWORD: password } = process.env
  const database = process.env.BOOTSTRAP_DB_NAME?.trim()
  const email = process.env.BOOTSTRAP_ADMIN_EMAIL?.trim().toLowerCase()
  const uriDatabase = uri?.match(/^mongodb(?:\+srv)?:\/\/[^/]+\/([^/?]+)(?:\?|$)/)?.[1]
  if (process.env.NODE_ENV !== 'production' || !database ||
      !/^[a-zA-Z0-9_-]+$/.test(database) || /^(admin|config|local|test|fixflow_demo)$/i.test(database) ||
      uriDatabase !== database) {
    throw new Error('Use production mode and a deployment URI whose database matches BOOTSTRAP_DB_NAME.')
  }
  if (!email || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error('Set BOOTSTRAP_ADMIN_EMAIL to a valid email address.')
  }
  if (!password || password.trim().length < 16 || Buffer.byteLength(password) > 72) {
    throw new Error('Set a private BOOTSTRAP_ADMIN_PASSWORD between 16 characters and 72 bytes.')
  }
  return { uri, email, password }
}

async function provisionDeployment({ uri, email, password }) {
  await connectDatabase(uri)
  const account = await User.findOne({ email }).select('role')
  if (account && account.role !== 'admin') return 'That email already belongs to a non-admin account.'
  if (!account && await User.exists({ role: 'admin' })) return 'This database already has a different administrator.'

  await seedCategories()
  if (!account) {
    const passwordHash = await bcrypt.hash(password, 12)
    await User.create({ _id: FIRST_ADMIN_ID, email, name: 'FixFlow Administrator', passwordHash, role: 'admin' })
  }
  console.log('Deployment catalog and admin are ready.')
}

async function runBootstrap() {
  let settings
  try {
    settings = readBootstrapSettings()
  } catch (error) {
    console.error(error.message)
    process.exitCode = 1
    return
  }
  try {
    const conflict = await provisionDeployment(settings)
    if (conflict) {
      console.error(conflict)
      process.exitCode = 1
    }
  } catch {
    // Driver errors may include connection information. Keep it out of the console.
    console.error('Deployment setup failed. Check database access and run bootstrap again.')
    process.exitCode = 1
  } finally {
    await mongoose.disconnect()
  }
}

await runBootstrap()
