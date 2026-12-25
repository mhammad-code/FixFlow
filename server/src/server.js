// Start Express and serve the built React client in production.
import { access } from 'node:fs/promises'
import { extname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import express from 'express'
import app from './app.js'
import { connectDatabase } from './config/db.js'

async function serveProductionClient() {
  const clientDirectory = fileURLToPath(new URL('../../client/dist/', import.meta.url))
  const indexFile = join(clientDirectory, 'index.html')
  try {
    await access(indexFile)
  } catch {
    throw new Error('Build the client with npm run build before starting in production.')
  }

  app.use('/api', (_req, res) => {
    res.status(404).json({ error: { code: 'NOT_FOUND', message: 'API route not found.' } })
  })
  // Vite emits fingerprinted filenames in this directory.
  app.use('/assets', express.static(join(clientDirectory, 'assets'), { index: false, immutable: true, maxAge: '1y' }))
  app.use(express.static(clientDirectory, { index: false, redirect: false }))
  // A direct React route reload needs the entry page. Missing assets should return 404.
  app.get('/{*page}', (req, res, next) => {
    if (req.params.page?.some(segment => segment.startsWith('.')) || extname(req.path) || !req.accepts('html')) {
      return next()
    }
    res.set('Cache-Control', 'no-cache').sendFile(indexFile)
  })
}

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
  if (process.env.NODE_ENV === 'production') {
    const origin = URL.parse(process.env.CLIENT_ORIGIN)
    const localHttp = origin?.protocol === 'http:' && origin.hostname === '127.0.0.1'
    if (!origin || origin.origin !== process.env.CLIENT_ORIGIN || (!localHttp && origin.protocol !== 'https:')) {
      throw new Error('Set CLIENT_ORIGIN to the exact HTTPS website origin without a trailing slash. Local production checks can use HTTP on 127.0.0.1.')
    }
  }
  if (demo) {
    process.env.CLIENT_ORIGIN = 'http://127.0.0.1:5174'
    console.log('Demo mode: fixflow_demo')
  }
  const port = demo ? 5019 : Number(process.env.PORT)
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('Set PORT in server/.env to a valid port number.')
  }
  const host = process.env.NODE_ENV === 'production' ? process.env.BIND_HOST || '127.0.0.1' : '127.0.0.1'
  if (!['127.0.0.1', '0.0.0.0'].includes(host)) {
    throw new Error('Set BIND_HOST to 127.0.0.1 or 0.0.0.0.')
  }
  if (process.env.NODE_ENV === 'production') await serveProductionClient()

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

  app.listen(port, host, (error) => {
    if (error) {
      console.error('Cannot start API:', error.code)
      process.exit(1)
    }
    console.log(`FixFlow API listening on ${host}:${port}`)
  })
}

startServer().catch((error) => {
  console.error(error.message)
  process.exit(1)
})
