// Check the browser origin and allow only fields needed for each auth action.
export function checkOrigin(req, res, next) {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next()
  if (!req.get('Origin') || req.get('Origin') !== process.env.CLIENT_ORIGIN) {
    return res.status(403).json({
      error: { code: 'ORIGIN_DENIED', message: 'Open FixFlow from the configured website.' },
    })
  }
  next()
}

export function validateCredentials(req, res, next) {
  const registering = req.path === '/register'
  const allowed = registering ? ['name', 'email', 'password', 'role'] : ['email', 'password']
  const body = req.body
  function invalid(message) {
    return res.status(400).json({ error: { code: 'INVALID_INPUT', message } })
  }

  if (!body || Array.isArray(body) || Object.keys(body).some(key => !allowed.includes(key))) {
    return invalid('Send only the requested fields.')
  }
  if (registering) {
    if (!['customer', 'worker'].includes(body.role)) return invalid('Choose customer or worker.')
    if (typeof body.name !== 'string' || !body.name.trim() || body.name.trim().length > 80) {
      return invalid('Enter your name using up to 80 characters.')
    }
  }
  if (typeof body.email !== 'string' || body.email.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email.trim())) {
    return invalid('Enter a valid email address.')
  }
  body.email = body.email.trim().toLowerCase()
  // bcrypt only uses the first 72 bytes, so reject longer passwords.
  if (typeof body.password !== 'string' || !body.password.trim() ||
      Buffer.byteLength(body.password) > 72 || (registering && body.password.length < 8)) {
    return invalid('Use at least 8 characters and at most 72 bytes for your password.')
  }
  next()
}
