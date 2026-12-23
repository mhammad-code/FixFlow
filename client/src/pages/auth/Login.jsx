// Sign in with email and password and preserve a selected worker's profile.
import ThemeToggle from '../../components/common/ThemeToggle.jsx'
import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ArrowRight, Eye, EyeOff } from 'lucide-react'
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
    <main className="grid min-h-svh place-items-center px-4 py-6 sm:py-10">
      <section className="auth-panel w-full max-w-[480px] rounded-2xl border p-5 sm:p-9">
        <p className="mb-6 border-b pb-5 text-xl font-bold tracking-tight">FixFlow<ThemeToggle /></p>
        <form onSubmit={handleLogin}>
          <h1 className="mb-6 text-[clamp(1.65rem,6vw,2.125rem)] font-bold leading-tight tracking-tight">Log in to FixFlow</h1>
          <label htmlFor="email">Email address</label>
          <input id="email" name="email" type="email" autoComplete="username" maxLength={254} required />
          <label htmlFor="password">Password</label>
          <div className="relative mb-6">
            <input id="password" name="password" type={showPassword ? 'text' : 'password'}
              autoComplete="current-password" required />
            <button type="button" className="absolute inset-y-0 right-0 grid w-12 place-items-center theme-muted"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              onClick={() => setShowPassword(!showPassword)}>
              {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
            </button>
          </div>
          {error && <p className="mb-4 text-sm theme-alert" role="alert">{error}</p>}
          <button className="auth-action" disabled={busy}>
            {busy ? 'Logging in...' : 'Log in'} <ArrowRight size={19} aria-hidden="true" />
          </button>
        </form>
        <p className="mt-6 text-center theme-muted">
          New to FixFlow? <Link className="font-semibold theme-link hover:underline"
            to={{ pathname: '/register', search: params.toString() }}>Create an account</Link>
        </p>
      </section>
    </main>
  )
}
