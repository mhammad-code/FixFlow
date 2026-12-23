// Start the local API after database setup or an explicit development skip.
import app from './app.js'
import { connectDatabase } from './config/db.js'

async function startServer() {
  const port = Number(process.env.PORT)
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('Set PORT in server/.env to a valid port number.')
  }

  if (process.env.SKIP_DB === 'true' && process.env.NODE_ENV !== 'production') {
    console.warn('MongoDB connection skipped for local setup.')
  } else {
    if (!process.env.MONGODB_URI) throw new Error('Set MONGODB_URI in server/.env.')
    try {
      await connectDatabase(process.env.MONGODB_URI)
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
