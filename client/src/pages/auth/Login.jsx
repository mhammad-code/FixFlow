// Sign in with email and password and preserve a selected worker's profile.
import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Eye, EyeOff } from 'lucide-react'
import Logo from '../../components/common/Logo.jsx'
import ThemeToggle from '../../components/common/ThemeToggle.jsx'
import AuthBackdrop from '../../components/common/AuthBackdrop.jsx'
import { useAuth } from '../../context/AuthContext.jsx'
import { authMessage } from '../../api/authApi.js'

export default function Login() {
  const [params] = useSearchParams()
  const { login } = useAuth()
  const [showPassword, setShowPassword] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function handleLogin(event) {
    event.preventDefault()
    const credentials = Object.fromEntries(new FormData(event.currentTarget))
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
        <Link className="auth-back-link" to="/">
          <ArrowLeft size={16} aria-hidden="true" />
          Back to home
        </Link>

        <section className="auth-panel" aria-labelledby="login-heading">
          <header className="auth-card-top">
            <Link className="auth-brand-link" to="/" aria-label="FixFlow home">
              <Logo />
            </Link>
            <ThemeToggle />
          </header>

          <div className="auth-heading-group">
            <h1 id="login-heading" className="auth-title">
              Log in to <em>FixFlow.</em>
            </h1>
            <p className="auth-subtitle">
              Manage your home service bookings, schedules, and reviews in one place.
            </p>
          </div>

          <form className="auth-form" onSubmit={handleLogin}>
            <div className="auth-field">
              <label htmlFor="email">Email address</label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="username"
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
                  autoComplete="current-password"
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
