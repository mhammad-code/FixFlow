// Let guests choose a customer or worker account and register securely.
import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, BriefcaseBusiness, Eye, EyeOff, House } from 'lucide-react'
import Logo from '../../components/common/Logo.jsx'
import ThemeToggle from '../../components/common/ThemeToggle.jsx'
import AuthBackdrop from '../../components/common/AuthBackdrop.jsx'
import { useAuth } from '../../context/AuthContext.jsx'
import { authMessage } from '../../api/authApi.js'

export default function Register() {
  const { register } = useAuth()
  const [params] = useSearchParams()
  const [role, setRole] = useState(params.get('role') === 'worker' ? 'worker' : 'customer')
  const [showPassword, setShowPassword] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function handleRegister(event) {
    event.preventDefault()
    const fields = Object.fromEntries(new FormData(event.currentTarget))
    setBusy(true)
    setError('')
    try {
      await register(fields)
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

        <section className="auth-panel" aria-labelledby="register-heading">
          <header className="auth-card-top">
            <Link className="auth-brand-link" to="/" aria-label="FixFlow home">
              <Logo />
            </Link>
            <ThemeToggle />
          </header>

          <div className="auth-heading-group">
            <h1 id="register-heading" className="auth-title">
              Create your <em>account.</em>
            </h1>
            <p className="auth-subtitle">
              Book trusted local professionals or grow your service business.
            </p>
          </div>

          <form className="auth-form" onSubmit={handleRegister}>
            <fieldset className="auth-fieldset">
              <legend>How will you use FixFlow?</legend>
              <div className="auth-role-grid">
                {['customer', 'worker'].map((option) => {
                  const Icon = option === 'customer' ? House : BriefcaseBusiness
                  const label = option === 'customer' ? 'Customer' : 'Worker'
                  return (
                    <label key={option} className="auth-role">
                      <input
                        className="sr-only"
                        type="radio"
                        name="role"
                        value={option}
                        checked={role === option}
                        onChange={() => setRole(option)}
                      />
                      <span className="auth-role-icon" aria-hidden="true">
                        <Icon size={17} />
                      </span>
                      <span>{label}</span>
                    </label>
                  )
                })}
              </div>
              {role === 'worker' && (
                <p className="auth-role-note">
                  Your profile needs approval before you can receive bookings.
                </p>
              )}
            </fieldset>

            <div className="auth-field">
              <label htmlFor="name">Full name</label>
              <input
                id="name"
                name="name"
                autoComplete="name"
                maxLength={80}
                placeholder="Your full name"
                required
              />
            </div>

            <div className="auth-field">
              <label htmlFor="email">Email address</label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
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
                  autoComplete="new-password"
                  minLength={8}
                  aria-describedby="password-tip"
                  placeholder="At least 8 characters"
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
              <p id="password-tip" className="auth-tip">Use at least 8 characters.</p>
            </div>

            {error && (
              <p className="auth-error" role="alert">
                {error}
              </p>
            )}

            <button className="auth-action" type="submit" disabled={busy}>
              <span>{busy ? 'Creating account...' : 'Create account'}</span>
              <ArrowRight size={18} aria-hidden="true" />
            </button>
          </form>

          <p className="auth-switch">
            Already registered?{' '}
            <Link
              className="theme-link"
              to={{ pathname: '/login', search: params.toString() }}
            >
              Log in
            </Link>
          </p>
        </section>
      </div>
    </main>
  )
}
