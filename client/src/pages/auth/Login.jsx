// Sign in with email and password and preserve a selected worker's profile.
import { useState } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router-dom'
import { ArrowRight, Eye, EyeOff } from 'lucide-react'
import AuthPageHeader from '../../components/common/AuthPageHeader.jsx'
import { useAuth } from '../../context/AuthContext.jsx'
import { authMessage } from '../../api/authApi.js'

export default function Login() {
  const [params] = useSearchParams()
  const { state } = useLocation()
  const signupEmail = state?.signupEmail
  const { login } = useAuth()
  const [showPassword, setShowPassword] = useState(false)
  const [editing, setEditing] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  function enableLoginEditing() {
    // Keep fresh fields read-only until interaction, then allow a saved login to fill the pair.
    setEditing(true)
  }

  async function handleLogin(event) {
    event.preventDefault()
    if (busy) return
    const fields = new FormData(event.currentTarget)
    // Browser autofill cannot change the account this signup redirect signs into.
    const credentials = { email: signupEmail || fields.get('email'), password: fields.get('password') }
    if (!credentials.email?.trim() || !credentials.password) {
      setError('Enter your email address and password.')
      return
    }
    setBusy(true)
    setError('')
    try {
      await login(credentials)
    } catch (err) {
      setError(authMessage(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="auth-panel" aria-labelledby="login-heading">
      <AuthPageHeader />
      <div className="auth-heading-group">
        <h1 id="login-heading" className="auth-title">
          Log in to <em>FixFlow.</em>
        </h1>
      </div>

      {state?.adminSignInRequired && (
        <p className="auth-error" role="alert">Sign in with an administrator account to open this page.</p>
      )}

      <form key={signupEmail || 'login'} className="auth-form" onSubmit={handleLogin}>
        <div className="auth-field">
          <label htmlFor="email">Email address</label>
          <input
            id="email"
            name={signupEmail ? undefined : 'email'}
            type="email"
            autoComplete={signupEmail ? 'off' : 'username'}
            spellCheck={false}
            value={signupEmail}
            readOnly={Boolean(signupEmail) || !editing}
            onFocus={enableLoginEditing}
            onPointerDown={enableLoginEditing}
            maxLength={254}
            placeholder="you@example.com"
            required
          />
        </div>

        <div className="auth-field">
          <label htmlFor="password">Password</label>
          <div className="auth-password-wrap">
            <input
              id="password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete={signupEmail ? 'new-password' : 'current-password'}
              readOnly={!editing}
              onFocus={enableLoginEditing}
              onPointerDown={enableLoginEditing}
              placeholder="Enter your password"
              required
            />
            <button
              type="button"
              className="auth-eye-btn"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
            </button>
          </div>
        </div>

        {error && (
          <p className="auth-error" role="alert">
            {error}
          </p>
        )}

        {error.includes('Verify your email') && (
          <Link className="theme-link text-sm" to="/verify-email" state={{ signupEmail }}>Resend verification email</Link>
        )}

        <button className="auth-action" type="submit" disabled={busy}>
          <span>{busy ? 'Logging in...' : 'Log in'}</span>
          <ArrowRight size={18} aria-hidden="true" />
        </button>
      </form>

      <p className="auth-switch"><Link className="theme-link" to="/forgot-password">Forgot password?</Link></p>

      <p className="auth-switch">
        New to FixFlow?{' '}
        <Link
          className="theme-link"
          to={{ pathname: '/register', search: params.toString() }}
        >
          Create an account
        </Link>
      </p>
    </section>
  )
}
