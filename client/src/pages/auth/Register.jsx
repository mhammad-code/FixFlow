// Let guests choose a customer or worker account and register securely.
import { useEffect, useRef, useState } from 'react'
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
  const [isRoleContentEntering, setIsRoleContentEntering] = useState(false)
  const roleTransitionFrameRef = useRef(null)

  function handleRoleChange(nextRole) {
    if (nextRole === role) return

    setRole(nextRole)
    setIsRoleContentEntering(true)
    if (roleTransitionFrameRef.current !== null) cancelAnimationFrame(roleTransitionFrameRef.current)
    roleTransitionFrameRef.current = requestAnimationFrame(() => {
      roleTransitionFrameRef.current = requestAnimationFrame(() => {
        setIsRoleContentEntering(false)
        roleTransitionFrameRef.current = null
      })
    })
  }

  useEffect(() => () => {
    if (roleTransitionFrameRef.current !== null) cancelAnimationFrame(roleTransitionFrameRef.current)
  }, [])

  async function handleRegister(event) {
    event.preventDefault()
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
              <div className="auth-role-grid" data-active-role={role}>
                <span className="register-role-indicator" aria-hidden="true" />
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
                <div className={`register-role-note-content${isRoleContentEntering ? ' is-entering' : ''}`}>
                  {role === 'worker' && (
                    <p className="auth-role-note">
                      Get approved to receive bookings.
                    </p>
                  )}
                </div>
              </div>
            </fieldset>

            <div className={`register-role-content${isRoleContentEntering ? ' is-entering' : ''}`}>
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

              <button className="auth-action" type="submit" disabled={busy}>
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
