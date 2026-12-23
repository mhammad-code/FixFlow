// Display a clear 404 screen when a visitor opens an unknown URL.
import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'

export default function NotFound() {
  return (
    <main className="detail-page">
      <section className="detail-card">
        <h1>Page not found</h1>
        <p className="theme-muted mt-2">The page you are looking for does not exist or may have moved.</p>
        <Link className="auth-action booking-submit mt-5" to="/">
          <ArrowLeft size={16} aria-hidden="true" /> Back to Home
        </Link>
      </section>
    </main>
  )
}
