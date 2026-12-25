// Return safe API errors without leaking submitted credentials or database details.
export function handleError(error, req, res, next) {
  if (res.headersSent) return next(error)
  if (error.code === 11000) {
    const keys = error.keyPattern || error.keyValue || {}
    if (keys.email) {
      return res.status(409).json({
        error: { code: 'EMAIL_IN_USE', message: 'An account already uses this email.' },
      })
    }
    if (keys.bookingId || /bookingId/.test(error.message || '')) {
      return res.status(409).json({
        error: { code: 'REVIEW_EXISTS', message: 'You have already reviewed this visit.' },
      })
    }
    if (keys.scheduledAt || keys.workerId || /workerId.*scheduledAt/.test(error.message || '')) {
      return res.status(409).json({
        error: { code: 'SLOT_TAKEN', message: 'That time slot was just booked. Please pick another time.' },
      })
    }
  }
  if (error.type === 'entity.too.large') {
    return res.status(413).json({ error: { code: 'PAYLOAD_TOO_LARGE', message: 'This request exceeds the allowed size.' } })
  }
  if (error.type === 'encoding.unsupported' || error.type === 'charset.unsupported') {
    return res.status(415).json({ error: { code: 'UNSUPPORTED_ENCODING', message: 'This request uses an unsupported encoding.' } })
  }
  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({ error: { code: 'INVALID_BODY', message: 'Check your request.' } })
  }
  if (error.code === 50) {
    return res.status(503).json({ error: { code: 'QUERY_TIMEOUT', message: 'The request took too long. Please try again.' } })
  }
  console.error(JSON.stringify({ event: 'api_unexpected_error', method: req.method }))
  res.status(500).json({ error: { code: 'SERVER_ERROR', message: 'Something went wrong. Please retry.' } })
}
