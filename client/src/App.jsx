// Route guests and signed-in accounts to the correct FixFlow screens.
import { useEffect, useState } from 'react'
import { BrowserRouter, Routes, Route, Navigate, useSearchParams } from 'react-router-dom'
import { LogOut } from 'lucide-react'
import { AuthProvider, useAuth } from './context/AuthContext.jsx'
import { authMessage } from './api/authApi.js'
import { getDashboard } from './api/dashboardApi.js'
import Register from './pages/auth/Register.jsx'
import Login from './pages/auth/Login.jsx'

function GuestRoute({ children }) {
  const { user } = useAuth()
  const [params] = useSearchParams()
  if (!user) return children
  const selectedWorker = params.get('returnTo') || ''
  // Only accept local profile paths. Profile content arrives with the directory.
  if (user.role === 'customer' && /^\/workers\/[a-f0-9]{24}$/i.test(selectedWorker)) {
    return <Navigate to={selectedWorker} replace />
  }
  return <Navigate to={'/' + user.role} replace />
}

function ProtectedDashboard({ role }) {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  if (user.role !== role) return <Navigate to={'/' + user.role} replace />
  return <DashboardAccount role={role} />
}

function DashboardAccount({ role }) {
  const { logout, restoreSession } = useAuth()
  const [account, setAccount] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    let active = true
    getDashboard(role).then(data => {
      if (active) setAccount(data)
    }).catch(err => {
      if (!active) return
      if ([401, 403].includes(err.response?.status)) restoreSession()
      else setError(authMessage(err))
    })
    return () => { active = false }
  }, [role, restoreSession])

  async function handleLogout() {
    setBusy(true)
    setError('')
    try {
      await logout()
    } catch (err) {
      setError(authMessage(err))
      setBusy(false)
    }
  }

  return (
    <main className="grid min-h-svh place-items-center px-4 py-6">
      <section className="auth-panel w-full max-w-[480px] rounded-2xl border border-[#303034] bg-[#121212] p-5 sm:p-9">
        <p className="mb-6 border-b border-[#303034] pb-5 text-xl font-bold tracking-tight">FixFlow</p>
        {account ? (
          <>
            <h1 className="text-3xl font-bold tracking-tight first-letter:uppercase">{account.role} dashboard</h1>
            <p className="mt-4 text-[#B8B8BF]">Signed in as <strong className="text-white">{account.name}</strong></p>
            {role === 'worker' && <p className="mt-2">Profile status: <span className="text-[#ff8938]">{account.approval}</span></p>}
          </>
        ) : error ? (
          <button className="underline" onClick={restoreSession}>Retry</button>
        ) : <p role="status">Loading account...</p>}
        {error && <p className="mt-4 text-orange-300" role="alert">{error}</p>}
        <button className="auth-action mt-7" disabled={busy} onClick={handleLogout}>
          <LogOut size={18} aria-hidden="true" /> {busy ? 'Logging out...' : 'Log out'}
        </button>
      </section>
    </main>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<main className="grid min-h-screen place-items-center"><h1 className="text-3xl font-bold">FixFlow</h1></main>} />
          <Route path="/login" element={<GuestRoute><Login /></GuestRoute>} />
          <Route path="/register" element={<GuestRoute><Register /></GuestRoute>} />
          {['customer', 'worker', 'admin'].map(role => (
            <Route key={role} path={'/' + role} element={<ProtectedDashboard role={role} />} />
          ))}
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}
