// Show the customer's booking totals, status filter tabs and booking history.
import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { useAuth } from '../../context/AuthContext.jsx'
import { getDashboard } from '../../api/dashboardApi.js'
import { listBookings } from '../../api/bookingApi.js'
import BookingCard from '../../components/common/BookingCard.jsx'
import useBookingRefresh from '../../hooks/useBookingRefresh.js'

const FILTERS = [
  { key: '', label: 'All' },
  { key: 'pending', label: 'Pending' },
  { key: 'awaiting_confirmation', label: 'Awaiting confirmation' },
  { key: 'accepted', label: 'Confirmed' },
  { key: 'in_progress', label: 'In Progress' },
  { key: 'completed', label: 'Completed' },
  { key: 'cancelled', label: 'Cancelled' },
  { key: 'rejected', label: 'Rejected' },
  { key: 'declined', label: 'Declined' },
]

export default function CustomerDashboard() {
  const { restoreSession } = useAuth()
  const [summary, setSummary] = useState(null)
  const [bookings, setBookings] = useState([])
  const [activeFilter, setActiveFilter] = useState('')
  const [status, setStatus] = useState('loading')
  const [error, setError] = useState('')

  const loadData = useCallback(async (signal) => {
    setError('')
    try {
      const [dashData, bookingData] = await Promise.all([
        getDashboard('customer', signal),
        listBookings(activeFilter ? { status: activeFilter } : undefined, signal),
      ])
      if (signal.aborted) return
      setSummary(dashData)
      setBookings(bookingData)
      setStatus('ready')
    } catch (err) {
      if (signal?.aborted) return
      if ([401, 403].includes(err.response?.status)) restoreSession()
      else {
        setError('Could not load your dashboard. Please retry.')
        setStatus('error')
      }
    }
  }, [activeFilter, restoreSession])

  const refresh = useBookingRefresh(loadData)

  useEffect(() => {
    setStatus('loading')
  }, [activeFilter])

  const counts = summary?.counts || {}

  return (
    <main className="dashboard-page">
      <header className="dashboard-header">
        <div>
          <h1 className="dashboard-title">
            Customer <em>Dashboard.</em>
          </h1>
          <p className="theme-muted mt-1">
            {summary ? `Welcome back, ${summary.name}.` : 'Track your home service visits.'}
          </p>
        </div>
        <Link className="auth-action dashboard-cta" to="/services">
          <span>Browse Services</span>
          <ArrowRight size={17} aria-hidden="true" />
        </Link>
      </header>

      <section className="stat-grid" aria-label="Booking summary">
        <article className="stat-card stat-tone-orange">
          <span>Total visits</span>
          <strong>{counts.total ?? 0}</strong>
        </article>
        <article className="stat-card stat-tone-butter">
          <span>Awaiting decision</span>
          <strong>{(counts.pending ?? 0) + (counts.awaiting_confirmation ?? 0)}</strong>
        </article>
        <article className="stat-card stat-tone-sky">
          <span>Upcoming / active</span>
          <strong>{(counts.accepted ?? 0) + (counts.in_progress ?? 0)}</strong>
        </article>
        <article className="stat-card stat-tone-sage">
          <span>Completed</span>
          <strong>{counts.completed ?? 0}</strong>
        </article>
      </section>

      <section className="detail-card">
        <div className="dashboard-section-head">
          <h2>Your bookings</h2>
          <div className="filter-tabs" role="tablist" aria-label="Filter bookings by status">
            {FILTERS.map(tab => (
              <button
                key={tab.key || 'all'}
                type="button"
                role="tab"
                aria-selected={activeFilter === tab.key}
                className={activeFilter === tab.key ? 'filter-tab is-active' : 'filter-tab'}
                onClick={() => setActiveFilter(tab.key)}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {status === 'loading' && <p className="theme-muted mt-4" role="status">Loading bookings...</p>}
        {status === 'error' && (
          <div className="mt-4" role="alert">
            <p className="auth-error">{error}</p>
            <button type="button" className="filter-reset mt-3" onClick={refresh}>Retry</button>
          </div>
        )}
        {status === 'ready' && bookings.length === 0 && (
          <p className="theme-muted mt-4">
            {activeFilter ? 'No bookings match this status.' : 'You have no bookings yet. Browse services to book your first visit.'}
          </p>
        )}
        {status === 'ready' && bookings.length > 0 && (
          <ul className="booking-list mt-4">
            {bookings.map(item => (
              <BookingCard key={item.id} booking={item} role="customer" onUpdated={refresh} />
            ))}
          </ul>
        )}
      </section>
    </main>
  )
}
