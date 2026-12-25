// Resend a signup verification link or confirm ownership with the original signup password.
import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import AuthPageHeader from '../../components/common/AuthPageHeader.jsx'
import { authMessage, resendEmailVerification, verifyEmail } from '../../api/authApi.js'

export default function EmailVerification() {
  const { hash, search, state } = useLocation()
  const navigate = useNavigate()
  const token = hash.slice(1)
  const confirm = /^[a-f0-9]{64}$/.test(token)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [verified, setVerified] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    if (busy) return
    const fields = new FormData(event.currentTarget)
    setBusy(true)
    setError('')
    setMessage('')
    try {
      if (confirm) {
        await verifyEmail(token, fields.get('password'))
        setVerified(true)
        navigate({ pathname: '/verify-email', search }, { replace: true })
      } else {
        setMessage(await resendEmailVerification(fields.get('email')))
      }
    } catch (err) {
      setError(authMessage(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="auth-panel" aria-labelledby="verify-email-heading">
      <AuthPageHeader />
      <div className="auth-heading-group">
        <h1 id="verify-email-heading" className="auth-title">Verify your <em>email.</em></h1>
      </div>
      {verified ? <p role="status">Email verified. You can now log in.</p> : (
        <form key={confirm ? 'confirm' : 'resend'} className="auth-form" onSubmit={handleSubmit}>
          <p className="theme-muted">
            {confirm ? 'Enter the password you chose when you signed up.' : 'Check your inbox for a verification link, or request a new one below.'}
          </p>
          <div className="auth-field">
            <label htmlFor="verification-field">{confirm ? 'Signup password' : 'Email address'}</label>
            <input id="verification-field" name={confirm ? 'password' : 'email'} type={confirm ? 'password' : 'email'}
              autoComplete={confirm ? 'current-password' : 'email'} maxLength={confirm ? 72 : 254}
              defaultValue={confirm ? undefined : state?.signupEmail} required />
          </div>
          {error && <p className="auth-error" role="alert">{error}</p>}
          {message && <p role="status">{message}</p>}
          <button className="auth-action" type="submit" disabled={busy}>
            <span>{busy ? 'Please wait…' : confirm ? 'Verify email' : 'Send verification link'}</span>
            <ArrowRight size={18} aria-hidden="true" />
          </button>
        </form>
      )}
      <p className="auth-switch">
        <Link className="theme-link" to={{ pathname: '/login', search }}>Back to login</Link>
        {confirm && !verified && <> · <Link className="theme-link" to="/verify-email">Request a new link</Link></>}
      </p>
    </section>
  )
}
