// Route guests and signed-in accounts to the correct FixFlow screens.
import { useEffect, useState } from 'react'
import { BrowserRouter, Routes, Route, Navigate, useSearchParams } from 'react-router-dom'
import { LogOut } from 'lucide-react'
import { AuthProvider, useAuth } from './context/AuthContext.jsx'
import { authMessage } from './api/authApi.js'
import { getDashboard } from './api/dashboardApi.js'
import { listBookings } from './api/bookingApi.js'
import AppShell from './components/common/AppShell.jsx'
import Home from './pages/Home.jsx'
import Services from './pages/Services.jsx'
import WorkerProfile from './pages/WorkerProfile.jsx'
import BookService from './pages/customer/BookService.jsx'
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

function ProtectedProfile() {
  const { user } = useAuth()
  return user ? <main className="p-8">[Account profile]</main> : <Navigate to="/login" replace />
}

function ProtectedCustomer({ children }) {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  if (user.role !== 'customer') return <Navigate to={'/' + user.role} replace />
  return children
}

function ProtectedDashboard({ role }) {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  if (user.role !== role) return <Navigate to={'/' + user.role} replace />
  return <DashboardAccount role={role} />
}

const PKT_FORMAT = new Intl.DateTimeFormat('en-PK', {
  timeZone: 'Asia/Karachi',
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
})

function DashboardAccount({ role }) {
  const { logout, restoreSession } = useAuth()
  const [account, setAccount] = useState(null)
  const [bookings, setBookings] = useState([])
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

    if (role === 'customer') {
      listBookings().then(data => {
        if (active) setBookings(data)
      }).catch(() => {
        // Keep the dashboard usable even if the bookings preview request fails.
      })
    }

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
    <main className="grid place-items-center px-4 py-8">
      <section className={role === 'customer' ? 'auth-panel w-full max-w-[720px] rounded-2xl border p-5 sm:p-9' : 'auth-panel w-full max-w-[480px] rounded-2xl border p-5 sm:p-9'}>
        <p className="mb-6 border-b pb-5 text-xl font-bold tracking-tight">FixFlow</p>
        {account ? (
          <>
            <h1 className="text-3xl font-bold tracking-tight first-letter:uppercase">{account.role} dashboard</h1>
            <p className="mt-4 theme-muted">Signed in as <strong className="theme-text">{account.name}</strong></p>
            {role === 'worker' && <p className="mt-2">Profile status: <span className="theme-link">{account.approval}</span></p>}
            {role === 'customer' && (
              <div className="mt-7">
                <h2 className="text-lg font-semibold mb-3">Your bookings</h2>
                {bookings.length === 0 ? (
                  <p className="theme-muted text-sm">You have no bookings yet. Choose a professional from the homepage to book a visit.</p>
                ) : (
                  <ul className="booking-list">
                    {bookings.map(item => (
                      <li key={item.id} className="booking-list-item">
                        <div>
                          <strong>{item.workerName}</strong>
                          <span className="theme-muted text-sm"> &middot; {item.category}</span>
                          <p className="theme-muted text-sm mt-1">
                            {PKT_FORMAT.format(new Date(item.scheduledAt))} PKT &middot; PKR {item.feePKR.toLocaleString('en-PK')}
                          </p>
                          <p className="text-sm mt-1">{item.issue}</p>
                        </div>
                        <span className="booking-status">{item.status.replace('_', ' ')}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </>
        ) : error ? (
          <button className="underline" onClick={restoreSession}>Retry</button>
        ) : <p role="status">Loading account...</p>}
        {error && <p className="mt-4 theme-alert" role="alert">{error}</p>}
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
          <Route path="/login" element={<GuestRoute><Login /></GuestRoute>} />
          <Route path="/register" element={<GuestRoute><Register /></GuestRoute>} />
          <Route element={<AppShell />}>
            <Route index element={<Home />} />
            <Route path="/services" element={<Services />} />
            <Route path="/workers/:id" element={<WorkerProfile />} />
            <Route path="/book/:workerId" element={<ProtectedCustomer><BookService /></ProtectedCustomer>} />
            <Route path="/profile" element={<ProtectedProfile />} />
            {['customer', 'worker', 'admin'].map(role => (
              <Route key={role} path={'/' + role} element={<ProtectedDashboard role={role} />} />
            ))}
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}
