// Let guests choose a customer or worker account and register securely.
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { ArrowRight, BriefcaseBusiness, Eye, EyeOff, House } from 'lucide-react'
import AuthBackdrop from '../../components/common/AuthBackdrop.jsx'
import AuthPageHeader, { AuthBackLink } from '../../components/common/AuthPageHeader.jsx'
import { authMessage, registerAccount } from '../../api/authApi.js'

export default function Register() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const [role, setRole] = useState(params.get('role') === 'worker' ? 'worker' : 'customer')
  const [showPassword, setShowPassword] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [isRoleSwitching, setIsRoleSwitching] = useState(false)
  const roleContentRef = useRef(null)
  const roleAnimationRef = useRef(null)

  function handleRoleChange(nextRole) {
    if (nextRole === role || isRoleSwitching || busy) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setRole(nextRole)
      return
    }

    setIsRoleSwitching(true)
    // Keep the fields mounted so their values survive the role change.
    const leave = roleContentRef.current.animate([
      { opacity: 1, transform: 'translateY(0)' },
      { opacity: 0, transform: 'translateY(-10px)' },
    ], { duration: 155, easing: 'ease-in', fill: 'forwards' })
    roleAnimationRef.current = leave
    leave.onfinish = () => setRole(nextRole)
  }

  useLayoutEffect(() => {
    if (!roleAnimationRef.current) return
    roleAnimationRef.current.cancel()
    const reveal = roleContentRef.current.animate([
      { opacity: 0, transform: 'translateY(22px) scale(0.985)' },
      { opacity: 1, transform: 'translateY(0) scale(1)' },
    ], { duration: 340, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' })
    roleAnimationRef.current = reveal
    reveal.onfinish = () => {
      roleAnimationRef.current = null
      setIsRoleSwitching(false)
    }
  }, [role])

  useEffect(() => () => roleAnimationRef.current?.cancel(), [])

  async function handleRegister(event) {
    event.preventDefault()
    if (busy || isRoleSwitching) return
    const fields = Object.fromEntries(new FormData(event.currentTarget))
    setBusy(true)
    setError('')
    try {
      const account = await registerAccount(fields)
      navigate({ pathname: '/login', search: params.toString() }, {
        replace: true,
        state: { signupEmail: account.email },
      })
    } catch (err) {
      setError(authMessage(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="auth-shell register-shell">
      <AuthBackdrop />
      <div className="auth-wrap">
        <AuthBackLink />

        <section className="auth-panel" aria-labelledby="register-heading">
          <AuthPageHeader />
          <div className="auth-heading-group">
            <h1 id="register-heading" className="auth-title">
              Create your <em>account.</em>
            </h1>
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
                        onChange={() => handleRoleChange(option)}
                      />
                      <span className="auth-role-icon" aria-hidden="true">
                        <Icon size={17} />
                      </span>
                      <span>{label}</span>
                    </label>
                  )
                })}
              </div>
              <div
                className={`register-role-note-slot${role === 'worker' ? ' is-visible' : ''}`}
                aria-live="polite"
              >
                <div className="register-role-note-content" aria-hidden={role !== 'worker'}>
                  <p className="auth-role-note">Get approved to receive bookings.</p>
                </div>
              </div>
            </fieldset>

            <div className="register-role-content" ref={roleContentRef}>
              <div className="register-field-grid">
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
                    spellCheck={false}
                    maxLength={254}
                    placeholder="you@example.com"
                    required
                  />
                </div>
              </div>

              <div className="auth-field">
                <div className="register-password-label">
                  <label htmlFor="password">Password</label>
                  <span id="password-tip" className="auth-tip">At least 8 characters</span>
                </div>
                <div className="auth-password-wrap">
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    minLength={8}
                    aria-describedby="password-tip"
                    placeholder="Choose a password"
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

              <button className="auth-action" type="submit" disabled={busy || isRoleSwitching}>
                <span>{busy ? 'Creating account...' : 'Create account'}</span>
                <ArrowRight size={18} aria-hidden="true" />
              </button>
            </div>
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
