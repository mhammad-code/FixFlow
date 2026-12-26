// Check account-email delivery and single-use account updates without a database or real mail.
import test from 'node:test'
import assert from 'node:assert/strict'
import bcrypt from 'bcrypt'
import User from '../src/models/User.js'
import { sendAccountLink, hashAccountToken } from '../src/controllers/accountEmail.js'
import { verifyEmail } from '../src/controllers/emailVerificationController.js'
import { resetPassword } from '../src/controllers/passwordResetController.js'

function response() {
  return { statusCode: 200, status(code) { this.statusCode = code; return this }, json(body) { this.body = body; return this }, sendStatus(code) { this.statusCode = code; return this } }
}

test('account email uses Resend and keeps token in the URL fragment', async t => {
  const previous = { key: process.env.RESEND_API_KEY, from: process.env.EMAIL_FROM, origin: process.env.CLIENT_ORIGIN }
  t.after(() => {
    for (const [name, value] of [['RESEND_API_KEY', previous.key], ['EMAIL_FROM', previous.from], ['CLIENT_ORIGIN', previous.origin]]) {
      if (value === undefined) delete process.env[name]
      else process.env[name] = value
    }
  })
  process.env.RESEND_API_KEY = 'test-placeholder'
  process.env.EMAIL_FROM = 'FixFlow <support@example.test>'
  process.env.CLIENT_ORIGIN = 'https://example.test'
  const token = 'a'.repeat(64)
  const sent = []
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    assert.equal(url, 'https://api.resend.com/emails')
    const body = JSON.parse(options.body)
    assert.deepEqual(body.to, ['recipient@example.test'])
    sent.push(body)
    return { ok: true }
  })
  await sendAccountLink('recipient@example.test', '/verify-email', token)
  await sendAccountLink('recipient@example.test', '/reset-password', token)
  for (const [message, path, action] of [
    [sent[0], '/verify-email', 'Verify email'],
    [sent[1], '/reset-password', 'Reset password'],
  ]) {
    const link = `https://example.test${path}#${token}`
    assert.ok(message.text.includes(`${action}: ${link}`))
    assert.ok(message.html.includes(`href="${link}"`))
    assert.ok(message.html.includes(`>${action}</a>`))
    assert.ok(message.html.includes('expires in 20 minutes'))
  }
})

test('verification consumes a hashed token only after password verification', async t => {
  const token = 'b'.repeat(64)
  const passwordHash = await bcrypt.hash('fixture-password', 4)
  t.mock.method(User, 'findOne', filter => {
    assert.equal(filter.emailVerificationHash, hashAccountToken(token))
    return { select: () => ({ lean: async () => ({ _id: 'fixture', passwordHash }) }) }
  })
  let consumed = false
  t.mock.method(User, 'updateOne', async (_filter, update) => {
    assert.ok(update.$unset.emailVerificationHash)
    if (consumed) return { modifiedCount: 0 }
    consumed = true
    return { modifiedCount: 1 }
  })
  const wrong = response()
  await verifyEmail({ body: { token, password: 'wrong' } }, wrong)
  assert.equal(wrong.statusCode, 400)
  assert.equal(consumed, false)
  const valid = response()
  await verifyEmail({ body: { token, password: 'fixture-password' } }, valid)
  assert.equal(valid.statusCode, 204)
  const replay = response()
  await verifyEmail({ body: { token, password: 'fixture-password' } }, replay)
  assert.equal(replay.statusCode, 400)
})

test('reset changes the password, revokes sessions and rejects a consumed link', async t => {
  const token = 'c'.repeat(64)
  t.mock.method(User, 'exists', async filter => {
    assert.equal(filter.passwordResetHash, hashAccountToken(token))
    return { _id: 'fixture' }
  })
  let consumed = false
  t.mock.method(User, 'updateOne', async (_filter, update) => {
    assert.equal(update.$inc.sessionVersion, 1)
    assert.ok(update.$unset.passwordResetHash)
    assert.ok(await bcrypt.compare('new-fixture-password', update.$set.passwordHash))
    if (consumed) return { modifiedCount: 0 }
    consumed = true
    return { modifiedCount: 1 }
  })
  const valid = response()
  await resetPassword({ body: { token, password: 'new-fixture-password' } }, valid)
  assert.equal(valid.statusCode, 204)
  const replay = response()
  await resetPassword({ body: { token, password: 'new-fixture-password' } }, replay)
  assert.equal(replay.statusCode, 400)
})
