// Sign in with email and password and preserve a selected worker's profile.
import { useState } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router-dom'
import { ArrowRight, Eye, EyeOff } from 'lucide-react'
import AuthBackdrop from '../../components/common/AuthBackdrop.jsx'
import AuthPageHeader, { AuthBackLink } from '../../components/common/AuthPageHeader.jsx'
import { useAuth } from '../../context/AuthContext.jsx'
import { authMessage } from '../../api/authApi.js'

export default function Login() {
  const [params] = useSearchParams()
  const { state } = useLocation()
  const signupEmail = state?.signupEmail
  const { login } = useAuth()
  const [showPassword, setShowPassword] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function handleLogin(event) {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    // Browser autofill cannot change the account this signup redirect signs into.
    const credentials = { email: signupEmail || fields.get('email'), password: fields.get('password') }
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
    <main className="auth-shell">
      <AuthBackdrop />
      <div className="auth-wrap">
        <AuthBackLink />

        <section className="auth-panel" aria-labelledby="login-heading">
          <AuthPageHeader />
          <div className="auth-heading-group">
            <h1 id="login-heading" className="auth-title">
              Log in to <em>FixFlow.</em>
            </h1>
          </div>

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
                readOnly={Boolean(signupEmail)}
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
                  autoComplete={signupEmail ? 'off' : 'current-password'}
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

            <button className="auth-action" type="submit" disabled={busy}>
              <span>{busy ? 'Logging in...' : 'Log in'}</span>
              <ArrowRight size={18} aria-hidden="true" />
            </button>
          </form>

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
      </div>
    </main>
  )
}
