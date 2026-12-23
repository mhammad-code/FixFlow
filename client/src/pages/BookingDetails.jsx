// Display one booking's full details, privacy-aware contact info, timeline and allowed actions.
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, CalendarDays, MapPin, Phone, Star } from 'lucide-react'
import { useAuth } from '../context/AuthContext.jsx'
import { getBooking, updateBookingStatus } from '../api/bookingApi.js'
import StatusBadge from '../components/common/StatusBadge.jsx'
import ReviewForm from '../components/common/ReviewForm.jsx'

const PKT_FORMAT = new Intl.DateTimeFormat('en-PK', {
  timeZone: 'Asia/Karachi',
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
})

function getAllowedActions(booking, role) {
  const startsInFuture = new Date(booking.scheduledAt).getTime() > Date.now()
  if (role === 'customer') {
    if ((booking.status === 'pending' || booking.status === 'accepted') && startsInFuture) {
      return [{ action: 'cancel', label: 'Cancel Booking', style: 'secondary' }]
    }
    return []
  }
  if (role === 'worker') {
    if (booking.status === 'pending') {
      const actions = []
      if (startsInFuture) actions.push({ action: 'accept', label: 'Accept Request', style: 'primary' })
      actions.push({ action: 'reject', label: 'Reject Request', style: 'secondary' })
      return actions
    }
    if (booking.status === 'accepted' && !startsInFuture) {
      return [{ action: 'start', label: 'Start Job', style: 'primary' }]
    }
    if (booking.status === 'in_progress') {
      return [{ action: 'complete', label: 'Mark Completed', style: 'primary' }]
    }
  }
  return []
}

export default function BookingDetails() {
  const { id } = useParams()
  const { user } = useAuth()
  const [booking, setBooking] = useState(null)
  const [status, setStatus] = useState('loading')
  const [busyAction, setBusyAction] = useState('')
  const [actionError, setActionError] = useState('')

  useEffect(() => {
    const controller = new AbortController()
    setStatus('loading')
    getBooking(id, controller.signal)
      .then(data => {
        setBooking(data)
        setStatus('ready')
      })
      .catch(err => {
        if (controller.signal.aborted) return
        setStatus(err.response?.status === 404 ? 'not_found' : 'error')
      })
    return () => controller.abort()
  }, [id])

  async function handleAction(action) {
    setBusyAction(action)
    setActionError('')
    try {
      await updateBookingStatus(id, action)
      const fresh = await getBooking(id)
      setBooking(fresh)
    } catch (err) {
      setActionError(err.response?.data?.error?.message || 'Could not update booking.')
      try {
        const fresh = await getBooking(id)
        setBooking(fresh)
      } catch {
        // Leave current view in place if refetch also fails.
      }
    } finally {
      setBusyAction('')
    }
  }

  const backTo = user ? `/${user.role}` : '/'

  if (status === 'loading') {
    return <main className="detail-page"><p className="theme-muted" role="status">Loading booking...</p></main>
  }

  if (status !== 'ready') {
    return (
      <main className="detail-page">
        <section className="detail-card">
          <h1>{status === 'not_found' ? 'Booking not found' : 'Could not load booking'}</h1>
          <p className="theme-muted mt-2">You may not have permission to view this booking.</p>
          <Link className="profile-secondary-link mt-5" to={backTo}>
            <ArrowLeft size={16} aria-hidden="true" /> Back to Dashboard
          </Link>
        </section>
      </main>
    )
  }

  const actions = getAllowedActions(booking, user?.role)

  return (
    <main className="detail-page">
      <Link className="profile-back-link" to={backTo}>
        <ArrowLeft size={16} aria-hidden="true" /> Back to Dashboard
      </Link>

      <section className="detail-card booking-card-shell">
        <div className="booking-header">
          <div>
            <h1 className="booking-title">
              {booking.category} <em>Visit.</em>
            </h1>
            <p className="theme-muted mt-1">
              Customer: <strong className="theme-text">{booking.customerName}</strong> &middot; Professional: <strong className="theme-text">{booking.workerName}</strong>
            </p>
          </div>
          <StatusBadge status={booking.status} overdue={booking.overdue} />
        </div>

        <div className="booking-detail-grid">
          <div>
            <p className="profile-meta">
              <CalendarDays size={16} aria-hidden="true" />
              {PKT_FORMAT.format(new Date(booking.scheduledAt))} PKT
            </p>
            {booking.address ? (
              <p className="profile-meta">
                <MapPin size={16} aria-hidden="true" /> {booking.address}
              </p>
            ) : (
              <p className="profile-meta">
                <MapPin size={16} aria-hidden="true" /> Exact address visible after acceptance
              </p>
            )}
            {booking.customerPhone && (
              <p className="profile-meta">
                <Phone size={16} aria-hidden="true" /> {booking.customerPhone}
              </p>
            )}
          </div>
          <div className="booking-fee-pill">
            <span>Agreed visit fee</span>
            <strong>PKR {booking.feePKR.toLocaleString('en-PK')}</strong>
          </div>
        </div>

        <div className="mt-5">
          <h2>Issue description</h2>
          <p className="profile-bio">{booking.issue}</p>
        </div>

        {actionError && <p className="auth-error mt-4" role="alert">{actionError}</p>}

        {actions.length > 0 && (
          <div className="booking-action-group mt-5">
            {actions.map(({ action, label, style }) => (
              <button
                key={action}
                type="button"
                className={style === 'primary' ? 'booking-btn-primary' : 'booking-btn-secondary'}
                disabled={Boolean(busyAction)}
                onClick={() => handleAction(action)}
              >
                {busyAction === action ? 'Updating...' : label}
              </button>
            ))}
          </div>
        )}
      </section>

      {booking.status === 'completed' && (
        <section className="detail-card">
          <h2>Review</h2>
          {booking.review ? (
            <div className="mt-3">
              <span className="worker-rating">
                <Star size={16} fill="currentColor" aria-hidden="true" />
                {booking.review.rating}/5
              </span>
              <p className="profile-bio">{booking.review.comment}</p>
            </div>
          ) : user?.role === 'customer' ? (
            <ReviewForm
              bookingId={booking.id}
              onSubmitted={review => setBooking(prev => ({ ...prev, review }))}
            />
          ) : (
            <p className="theme-muted mt-2">No review submitted yet.</p>
          )}
        </section>
      )}

      <section className="detail-card">
        <h2>Status timeline</h2>
        {booking.history.length === 0 ? (
          <p className="theme-muted mt-2">No status history recorded.</p>
        ) : (
          <ol className="booking-timeline">
            {booking.history.map((entry, idx) => (
              <li key={`${entry.status}-${idx}`}>
                <StatusBadge status={entry.status} />
                <span className="theme-muted text-sm">
                  by <strong className="theme-text">{entry.actorName}</strong> &middot; {PKT_FORMAT.format(new Date(entry.time))} PKT
                </span>
              </li>
            ))}
          </ol>
        )}
      </section>
    </main>
  )
}
