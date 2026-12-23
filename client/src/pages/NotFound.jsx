// Display a clear 404 screen when a visitor opens an unknown URL.
import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { useAuth } from '../context/AuthContext.jsx'

export default function NotFound() {
  const { user } = useAuth()
  const isStaff = user?.role === 'admin' || user?.role === 'worker'
  const backTo = isStaff ? `/${user.role}` : '/'
  const backLabel = isStaff ? 'Back to Dashboard' : 'Back to Home'

  return (
    <main className="detail-page">
      <section className="detail-card not-found-card">
        <p className="not-found-code" aria-hidden="true">404</p>
        <h1 className="services-title">
          Page not <em>found.</em>
        </h1>
        <p className="theme-muted">
          The page you are looking for does not exist or may have moved.
        </p>
        <Link className="auth-action booking-submit" to={backTo}>
          <ArrowLeft size={16} aria-hidden="true" />
          <span>{backLabel}</span>
        </Link>
      </section>
    </main>
  )
}
