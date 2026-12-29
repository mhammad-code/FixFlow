// Route guests and signed-in accounts to the correct FixFlow screens.
import { lazy, Suspense } from 'react'
import { BrowserRouter, Routes, Route, Navigate, Outlet, useSearchParams } from 'react-router-dom'
import { LoaderCircle } from 'lucide-react'
import { AuthProvider, useAuth } from './context/AuthContext.jsx'
import AppShell from './components/common/AppShell.jsx'
import AuthLayout from './components/common/AuthLayout.jsx'
import PageTransition from './components/common/PageTransition.jsx'
import Home from './pages/Home.jsx'
import NotFound from './pages/NotFound.jsx'
import AdminAccessDenied from './pages/admin/AdminAccessDenied.jsx'

const Profile = lazy(() => import('./pages/Profile.jsx'))
const Services = lazy(() => import('./pages/Services.jsx'))
const WorkerProfile = lazy(() => import('./pages/WorkerProfile.jsx'))
const BookService = lazy(() => import('./pages/customer/BookService.jsx'))
const CustomerDashboard = lazy(() => import('./pages/customer/CustomerDashboard.jsx'))
const WorkerDashboard = lazy(() => import('./pages/worker/WorkerDashboard.jsx'))
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard.jsx'))
const BookingDetails = lazy(() => import('./pages/BookingDetails.jsx'))
const Register = lazy(() => import('./pages/auth/Register.jsx'))
const Login = lazy(() => import('./pages/auth/Login.jsx'))
const PasswordReset = lazy(() => import('./pages/auth/PasswordReset.jsx'))
const EmailVerification = lazy(() => import('./pages/auth/EmailVerification.jsx'))

function SessionBoundary() {
  const { loading, sessionError, restoreSession } = useAuth()
  if (loading) return (
    <main className="grid min-h-[45vh] place-items-center" role="status">
      <LoaderCircle className="motion-safe:animate-spin" size={26} aria-hidden="true" />
      <span className="sr-only">Loading account</span>
    </main>
  )
  if (sessionError) return (
    <main className="p-8 text-center">
      <p role="alert">{sessionError}</p>
      <button type="button" className="theme-link mt-4" onClick={restoreSession}>Retry</button>
    </main>
  )
  return <Outlet />
}

function GuestRoute() {
  const { user } = useAuth()
  const [params] = useSearchParams()
  if (!user) return <Outlet />
  const selectedWorker = params.get('returnTo') || ''
  if (user.role === 'customer' && /^\/workers\/[a-f0-9]{24}$/i.test(selectedWorker)) {
    return <Navigate to={selectedWorker} replace />
  }
  return <Navigate to={'/' + user.role} replace />
}

function UnauthRedirect() {
  const { justLoggedOut } = useAuth()
  return <Navigate to={justLoggedOut ? '/' : '/login'} replace />
}

function ProtectedProfile() {
  const { user } = useAuth()
  return user ? <Profile /> : <UnauthRedirect />
}

function ProtectedCustomer({ children }) {
  const { user } = useAuth()
  if (!user) return <UnauthRedirect />
  if (user.role !== 'customer') return <Navigate to={'/' + user.role} replace />
  return children
}

function ProtectedBookingDetails() {
  const { user } = useAuth()
  return user ? <BookingDetails /> : <UnauthRedirect />
}

function ProtectedDashboard({ role }) {
  const { user, justLoggedOut } = useAuth()
  if (!user && role === 'admin' && !justLoggedOut) {
    return <Navigate to="/login" replace state={{ adminSignInRequired: true }} />
  }
  if (!user) return <UnauthRedirect />
  if (role === 'admin' && user.role !== 'admin') {
    return <AdminAccessDenied dashboardPath={'/' + user.role} />
  }
  if (user.role !== role) return <Navigate to={'/' + user.role} replace />
  if (role === 'customer') return <CustomerDashboard />
  if (role === 'worker') return <WorkerDashboard />
  return <AdminDashboard />
}

export default function App() {
  return (
    <BrowserRouter>
      <PageTransition />
      <AuthProvider>
        <Suspense fallback={<p className="p-8 theme-muted" role="status">Loading page...</p>}>
        <Routes>
          <Route element={<SessionBoundary />}>
            <Route element={<GuestRoute />}>
              <Route element={<AuthLayout />}>
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
              </Route>
            </Route>
          </Route>
          <Route element={<AuthLayout />}>
            <Route path="/forgot-password" element={<PasswordReset key="request" />} />
            <Route path="/reset-password" element={<PasswordReset key="confirm" confirm />} />
            <Route path="/verify-email" element={<EmailVerification />} />
          </Route>
          <Route element={<AppShell />}>
            <Route index element={<Home />} />
            <Route path="/services" element={<Services />} />
            <Route path="/workers/:id" element={<WorkerProfile />} />
            <Route element={<SessionBoundary />}>
              <Route path="/book/:workerId" element={<ProtectedCustomer><BookService /></ProtectedCustomer>} />
              <Route path="/bookings/:id" element={<ProtectedBookingDetails />} />
              <Route path="/profile" element={<ProtectedProfile />} />
              {['customer', 'worker', 'admin'].map(role => (
                <Route key={role} path={'/' + role} element={<ProtectedDashboard role={role} />} />
              ))}
            </Route>
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
        </Suspense>
      </AuthProvider>
    </BrowserRouter>
  )
}
