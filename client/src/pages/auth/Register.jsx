// Let guests choose a customer or worker account and register securely.
import ThemeToggle from '../../components/common/ThemeToggle.jsx'
import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ArrowRight, BriefcaseBusiness, Eye, EyeOff, House } from 'lucide-react'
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
    <main className="grid min-h-svh place-items-center px-4 py-6 sm:py-10">
      <section className="auth-panel w-full max-w-[480px] rounded-2xl border p-5 sm:p-9">
        <p className="mb-6 border-b pb-5 text-xl font-bold tracking-tight">FixFlow<ThemeToggle /></p>
        <form onSubmit={handleRegister}>
          <h1 className="text-[clamp(1.65rem,6vw,2.125rem)] font-bold leading-tight tracking-tight">Create your account</h1>
          <fieldset className="my-6">
            <legend className="mb-3 text-sm theme-muted">How will you use FixFlow?</legend>
            <div className="grid grid-cols-2 gap-3">
              {['customer', 'worker'].map(option => {
                const Icon = option === 'customer' ? House : BriefcaseBusiness
                return (
                  <label key={option} className="auth-role">
                    <input className="sr-only" type="radio" name="role" value={option}
                      checked={role === option} onChange={() => setRole(option)} />
                    <Icon size={18} aria-hidden="true" />
                    {option === 'customer' ? 'Customer' : 'Worker'}
                  </label>
                )
              })}
            </div>
            {role === 'worker' && (
              <p className="mt-3 text-sm theme-muted">Your profile needs approval before you can receive bookings.</p>
            )}
          </fieldset>
          <label htmlFor="name">Full name</label>
          <input id="name" name="name" autoComplete="name" maxLength={80} required />
          <label htmlFor="email">Email address</label>
          <input id="email" name="email" type="email" autoComplete="email" maxLength={254} required />
          <label htmlFor="password">Password</label>
          <div className="relative">
            <input id="password" name="password" type={showPassword ? 'text' : 'password'}
              autoComplete="new-password" minLength={8} aria-describedby="password-tip" required />
            <button type="button" className="absolute inset-y-0 right-0 grid w-12 place-items-center theme-muted"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              onClick={() => setShowPassword(!showPassword)}>
              {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
            </button>
          </div>
          <p id="password-tip" className="mt-2 mb-6 text-sm theme-muted">Use at least 8 characters.</p>
          <button className="auth-action" disabled={busy}>
            {busy ? 'Creating account...' : 'Create account'} <ArrowRight size={19} aria-hidden="true" />
          </button>
          <p className="mt-6 text-center theme-muted">
            Already registered? <Link className="font-semibold theme-link hover:underline"
              to={{ pathname: '/login', search: params.toString() }}>Log in</Link>
          </p>
        </form>
        {error && <p className="mt-4 text-sm theme-alert" role="alert">{error}</p>}
      </section>
    </main>
  )
}
