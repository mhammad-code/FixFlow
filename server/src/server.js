// Start the local API after database setup or an explicit development skip.
import app from './app.js'
import { connectDatabase } from './config/db.js'

async function startServer() {
  const demo = process.argv.includes('--demo')
  const uri = demo ? process.env.DEMO_MONGODB_URI : process.env.MONGODB_URI
  if (demo && (process.env.NODE_ENV === 'production' ||
      uri !== 'mongodb://127.0.0.1:27017/fixflow_demo')) {
    throw new Error('Demo mode requires the local fixflow_demo database outside production.')
  }
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.trim().length < 32) {
    throw new Error('Set a random JWT_SECRET of at least 32 characters in server/.env.')
  }
  if (!process.env.CLIENT_ORIGIN) throw new Error('Set CLIENT_ORIGIN in server/.env.')
  if (demo) {
    process.env.CLIENT_ORIGIN = 'http://127.0.0.1:5174'
    console.log('Demo mode: fixflow_demo')
  }
  const port = demo ? 5019 : Number(process.env.PORT)
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('Set PORT in server/.env to a valid port number.')
  }

  if (!demo && process.env.SKIP_DB === 'true' && process.env.NODE_ENV !== 'production') {
    console.warn('MongoDB connection skipped for local setup.')
  } else {
    if (!uri) throw new Error('Set MONGODB_URI in server/.env.')
    try {
      await connectDatabase(uri)
    } catch {
      throw new Error('MongoDB connection failed. Check MongoDB and MONGODB_URI.')
    }
  }

  app.listen(port, '127.0.0.1', (error) => {
    if (error) {
      console.error('Cannot start API:', error.code)
      process.exit(1)
    }
    console.log('FixFlow API running at http://127.0.0.1:' + port)
  })
}

startServer().catch((error) => {
  console.error(error.message)
  process.exit(1)
})
