// Share Brevo delivery and short-lived account-link helpers across auth controllers.
import { createHash, randomBytes } from 'node:crypto'

export const accountEmailReady = () => Boolean(process.env.BREVO_API_KEY?.trim() && process.env.BREVO_SENDER_EMAIL?.trim() && process.env.CLIENT_ORIGIN)
export const createAccountToken = () => randomBytes(32).toString('hex')
export const hashAccountToken = token => createHash('sha256').update(token).digest('hex')
export const validAccountToken = token => typeof token === 'string' && /^[a-f0-9]{64}$/.test(token)
export const validAccountEmail = email => email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)

export async function sendAccountLink(email, path, token, subject) {
  const link = new URL(path, process.env.CLIENT_ORIGIN)
  link.hash = token
  const response = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: { 'api-key': process.env.BREVO_API_KEY, 'content-type': 'application/json' },
    signal: AbortSignal.timeout(2500),
    body: JSON.stringify({
      sender: { email: process.env.BREVO_SENDER_EMAIL, name: 'FixFlow' },
      to: [{ email }],
      subject,
      textContent: `${subject}\n\n${link.href}\n\nThis link expires in 20 minutes. If you did not request it, ignore this email.`,
    }),
  })
  if (!response.ok) throw new Error('Account email delivery was rejected.')
}
