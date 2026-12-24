// Explain why the admin dashboard is unavailable to the signed-in account.
import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'

export default function AdminAccessDenied({ dashboardPath }) {
  return (
    <main className="detail-page">
      <section className="detail-card not-found-card">
        <p className="not-found-code" aria-hidden="true">403</p>
        <h1 className="services-title">Access <em>denied.</em></h1>
        <p className="theme-muted" role="alert">Only administrators can open this dashboard.</p>
        <Link className="auth-action booking-submit" to={dashboardPath}>
          <ArrowLeft size={16} aria-hidden="true" />
          <span>Back to Dashboard</span>
        </Link>
      </section>
    </main>
  )
}
