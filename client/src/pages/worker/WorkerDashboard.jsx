// Show the worker's approval status, availability toggle, visit fee total and booking queue.
import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Settings } from 'lucide-react'
import { useAuth } from '../../context/AuthContext.jsx'
import { getDashboard } from '../../api/dashboardApi.js'
import { listBookings } from '../../api/bookingApi.js'
import { updateWorkerProfile } from '../../api/workerApi.js'
import BookingCard from '../../components/common/BookingCard.jsx'
import StatusBadge from '../../components/common/StatusBadge.jsx'
import useBookingRefresh from '../../hooks/useBookingRefresh.js'

const FILTERS = [
  { key: '', label: 'All' },
  { key: 'pending', label: 'Pending' },
  { key: 'awaiting_confirmation', label: 'Awaiting confirmation' },
  { key: 'accepted', label: 'Confirmed' },
  { key: 'in_progress', label: 'In Progress' },
  { key: 'completed', label: 'Completed' },
  { key: 'rejected', label: 'Rejected' },
  { key: 'declined', label: 'Declined' },
  { key: 'cancelled', label: 'Cancelled' },
]

export default function WorkerDashboard() {
  const { restoreSession } = useAuth()
  const [summary, setSummary] = useState(null)
  const [bookings, setBookings] = useState([])
  const [activeFilter, setActiveFilter] = useState('')
  const [status, setStatus] = useState('loading')
  const [toggleBusy, setToggleBusy] = useState(false)
  const [error, setError] = useState('')

  const loadData = useCallback(async (signal) => {
    setError('')
    try {
      const [dashData, bookingData] = await Promise.all([
        getDashboard('worker', signal),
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

  async function handleToggleAvailability() {
    if (!summary || toggleBusy) return
    setToggleBusy(true)
    setError('')
    try {
      const next = !summary.available
      await updateWorkerProfile({ available: next })
      setSummary(prev => ({ ...prev, available: next }))
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Could not update availability.')
    } finally {
      setToggleBusy(false)
    }
  }

  const counts = summary?.counts || {}

  return (
    <main className="dashboard-page">
      <header className="dashboard-header">
        <div>
          <div className="dashboard-title-row">
            <h1 className="dashboard-title">
              Worker <em>Dashboard.</em>
            </h1>
            {summary && <StatusBadge status={summary.approval} />}
          </div>
          <p className="theme-muted mt-1">
            {summary ? `Signed in as ${summary.name}.` : 'Manage your schedule and service requests.'}
          </p>
        </div>
        <div className="booking-action-group">
          {summary && (
            <button
              type="button"
              className={summary.available ? 'booking-btn-primary' : 'booking-btn-secondary'}
              disabled={toggleBusy}
              onClick={handleToggleAvailability}
            >
              {toggleBusy
                ? 'Saving...'
                : summary.available
                  ? 'Available: ON'
                  : 'Available: OFF'}
            </button>
          )}
          <Link className="filter-reset" to="/profile">
            <Settings size={16} aria-hidden="true" /> Edit Profile
          </Link>
        </div>
      </header>

      {summary?.approval === 'pending' && (
        <p className="dashboard-notice" role="status">
          Your profile is pending admin approval. Complete your profile and working days while you wait.
        </p>
      )}
      {summary?.approval === 'rejected' && (
        <p className="theme-alert dashboard-notice" role="alert">
          Profile rejected{summary.rejectionReason ? `: ${summary.rejectionReason}` : '.'} Update and resubmit from your profile page.
        </p>
      )}

      <section className="stat-grid" aria-label="Worker summary">
        <article className="stat-card stat-tone-butter">
          <span>Awaiting decision</span>
          <strong>{(counts.pending ?? 0) + (counts.awaiting_confirmation ?? 0)}</strong>
        </article>
        <article className="stat-card stat-tone-sky">
          <span>Confirmed</span>
          <strong>{counts.accepted ?? 0}</strong>
        </article>
        <article className="stat-card stat-tone-orange">
          <span>In progress</span>
          <strong>{counts.in_progress ?? 0}</strong>
        </article>
        <article className="stat-card stat-tone-sage">
          <span>Completed</span>
          <strong>{counts.completed ?? 0}</strong>
        </article>
        <article className="stat-card stat-highlight stat-tone-orange">
          <span>Completed visit fees</span>
          <strong>PKR {(summary?.completedFeesPKR ?? 0).toLocaleString('en-PK')}</strong>
        </article>
      </section>

      <section className="detail-card">
        <div className="dashboard-section-head">
          <h2>Requests &amp; schedule</h2>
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

        {error && <p className="auth-error mt-4" role="alert">{error}</p>}
        {status === 'loading' && <p className="theme-muted mt-4" role="status">Loading bookings...</p>}
        {status === 'error' && (
          <button type="button" className="filter-reset mt-3" onClick={refresh}>Retry</button>
        )}
        {status === 'ready' && bookings.length === 0 && (
          <p className="theme-muted mt-4">
            {activeFilter ? 'No bookings match this status.' : 'No booking requests yet.'}
          </p>
        )}
        {status === 'ready' && bookings.length > 0 && (
          <ul className="booking-list mt-4">
            {bookings.map(item => (
              <BookingCard key={item.id} booking={item} role="worker" onUpdated={refresh} />
            ))}
          </ul>
        )}
      </section>
    </main>
  )
}
