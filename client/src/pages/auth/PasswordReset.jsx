// Request a reset email or set a new password using the link from that email.
import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import AuthPageHeader from '../../components/common/AuthPageHeader.jsx'
import { authMessage, requestPasswordReset, resetPassword } from '../../api/authApi.js'

export default function PasswordReset({ confirm = false }) {
  const { hash } = useLocation()
  const token = hash.slice(1)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const invalidLink = confirm && !/^[a-f0-9]{64}$/.test(token)

  async function handleSubmit(event) {
    event.preventDefault()
    if (busy || invalidLink) return
    const fields = new FormData(event.currentTarget)
    setBusy(true)
    setError('')
    try {
      if (confirm) {
        const password = fields.get('password')
        if (password !== fields.get('confirmPassword')) {
          setError('The passwords do not match.')
          return
        }
        await resetPassword(token, password)
        window.history.replaceState(window.history.state, '', '/reset-password')
        setMessage('Password updated. Log in with your new password.')
      } else {
        setMessage(await requestPasswordReset(fields.get('email')))
      }
    } catch (err) {
      setError(authMessage(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="auth-panel" aria-labelledby="password-reset-heading">
      <AuthPageHeader />
      <div className="auth-heading-group">
        <h1 id="password-reset-heading" className="auth-title">
          {confirm ? 'Set a new ' : 'Forgot your '}<em>{confirm ? 'password.' : 'password?'}</em>
        </h1>
      </div>
      {message ? (
        <p role="status">{message}</p>
      ) : invalidLink ? (
        <p role="alert">This link is invalid. <Link className="theme-link" to="/forgot-password">Request a new link</Link>.</p>
      ) : (
        <form className="auth-form" onSubmit={handleSubmit}>
          {confirm ? (
            <>
              <div className="auth-field">
                <label htmlFor="reset-password">New password</label>
                <input id="reset-password" name="password" type="password" autoComplete="new-password" minLength={8} required />
              </div>
              <div className="auth-field">
                <label htmlFor="confirm-password">Confirm new password</label>
                <input id="confirm-password" name="confirmPassword" type="password" autoComplete="new-password" minLength={8} required />
              </div>
            </>
          ) : (
            <div className="auth-field">
              <label htmlFor="reset-email">Email address</label>
              <input id="reset-email" name="email" type="email" autoComplete="email" maxLength={254} required />
            </div>
          )}
          {error && <p className="auth-error" role="alert">{error}</p>}
          <button className="auth-action" type="submit" disabled={busy}>
            <span>{busy ? 'Please wait…' : confirm ? 'Update password' : 'Send reset link'}</span>
            <ArrowRight size={18} aria-hidden="true" />
          </button>
        </form>
      )}
      <p className="auth-switch">
        <a className="theme-link" href="/login">Back to login</a>
        {confirm && !message && !invalidLink && <> · <Link className="theme-link" to="/forgot-password">Request a new link</Link></>}
      </p>
    </section>
  )
}
