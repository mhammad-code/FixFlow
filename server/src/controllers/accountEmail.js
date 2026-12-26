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

const emailCopy = {
  '/verify-email': {
    subject: 'Verify your FixFlow email',
    heading: 'Confirm your email address',
    description: 'Thanks for joining FixFlow. Verify your email to finish setting up your account.',
    action: 'Verify email',
  },
  '/reset-password': {
    subject: 'Reset your FixFlow password',
    heading: 'Set a new password',
    description: 'Use the link below to choose a new password for your FixFlow account.',
    action: 'Reset password',
  },
}

const expiry = 'This link expires in 20 minutes. If you did not request this, you can ignore this email.'

function accountEmailHtml({ heading, description, action }, url) {
  const href = url.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
</head>
<body style="margin:0;background:#faf3e4;color:#141110;font-family:Arial,sans-serif">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#faf3e4">
    <tr><td align="center" style="padding:24px 12px">
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:540px;background:#fff;border:1px solid #e7e2d9;border-radius:16px">
        <tr><td style="padding:24px;border-bottom:1px solid #e7e2d9;font-size:23px;font-weight:bold">Fix<span style="color:#b83c15">Flow</span></td></tr>
        <tr><td style="padding:24px">
          <h1 style="margin:0 0 12px;font-size:26px;line-height:1.2">${heading}</h1>
          <p style="margin:0 0 24px;font-size:16px;line-height:1.6">${description}</p>
          <p style="margin:0 0 24px"><a href="${href}" style="display:inline-block;background:#b83c15;color:#fff;border-radius:24px;padding:14px 24px;font-size:16px;font-weight:bold;text-decoration:none">${action}</a></p>
          <p style="margin:0 0 16px;color:#574c44;font-size:14px;line-height:1.6">${expiry}</p>
          <p style="margin:0;color:#574c44;font-size:14px;line-height:1.6">
            If the button doesn't work, copy and paste this link into your browser:<br>
            <a href="${href}" style="color:#a73313;word-break:break-all">${href}</a>
          </p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`
}

export async function sendAccountLink(email, path, token) {
  const copy = emailCopy[path]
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
      subject: copy.subject,
      html: accountEmailHtml(copy, link.href),
      text: `${copy.heading}\n\n${copy.description}\n\n${copy.action}: ${link.href}\n\n${expiry}`,
    }),
  })
  if (!response.ok) throw new Error('Account email delivery was rejected.')
}
