// Build short-lived account links and send transactional mail through Resend.
import { createHash, randomBytes } from 'node:crypto'

export const accountEmailReady = () => Boolean(
  process.env.RESEND_API_KEY?.trim()
  && process.env.EMAIL_FROM?.trim()
  && process.env.CLIENT_ORIGIN?.trim(),
)

export const createAccountToken = () => randomBytes(32).toString('hex')
export const hashAccountToken = token => createHash('sha256').update(token).digest('hex')
export const validAccountToken = token => typeof token === 'string' && /^[a-f0-9]{64}$/.test(token)
export const validAccountEmail = email => email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)

export async function sendAccountLink(email, path, token, subject) {
  const link = new URL(path, process.env.CLIENT_ORIGIN)
  link.hash = token
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      'Content-Type': 'application/json',
    },
    signal: AbortSignal.timeout(5000),
    body: JSON.stringify({
      from: process.env.EMAIL_FROM,
      to: [email],
      subject,
      text: `${subject}\n\n${link.href}\n\nThis link expires in 20 minutes. If you did not request it, ignore this email.`,
    }),
  })
  if (!response.ok) throw new Error('Account email delivery was rejected.')
}
