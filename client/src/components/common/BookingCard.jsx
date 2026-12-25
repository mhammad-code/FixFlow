// Present one booking summary with links to details and allowed role-specific actions.
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, Star } from 'lucide-react'
import { updateBookingStatus } from '../../api/bookingApi.js'
import StatusBadge from './StatusBadge.jsx'
import { getAllowedBookingActions } from './bookingActions.js'

const PKT_FORMAT = new Intl.DateTimeFormat('en-PK', {
  timeZone: 'Asia/Karachi',
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
})

export default function BookingCard({ booking, role, onUpdated }) {
  const [busyAction, setBusyAction] = useState('')
  const [error, setError] = useState('')
  const actions = getAllowedBookingActions(booking, role)
  const otherParty = role === 'worker' ? booking.customerName : booking.workerName

  async function handleAction(action) {
    setBusyAction(action)
    setError('')
    try {
      const updated = await updateBookingStatus(booking.id, action)
      if (onUpdated) onUpdated(updated)
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Could not update booking.')
    } finally {
      setBusyAction('')
    }
  }

  return (
    <li className="booking-card">
      <div className="booking-card-top">
        <div>
          <strong>{otherParty}</strong>
          <span className="theme-muted text-sm"> &middot; {booking.category}</span>
          <p className="theme-muted text-sm mt-1">
            {PKT_FORMAT.format(new Date(booking.scheduledAt))} PKT &middot; PKR {booking.feePKR.toLocaleString('en-PK')}
          </p>
          <p className="text-sm mt-1">{booking.issue}</p>
        </div>
        <div className="booking-card-status">
          <StatusBadge status={booking.status} overdue={booking.overdue} />
          {role === 'worker' && booking.status === 'completed' && booking.rating != null && (
            <span className="rating-display booking-card-rating" role="img" aria-label={`${booking.rating} out of 5 stars`}>
              {[1, 2, 3, 4, 5].map(value => (
                <Star key={value} size={14} fill={value <= booking.rating ? 'currentColor' : 'none'} aria-hidden="true" />
              ))}
            </span>
          )}
        </div>
      </div>

      {error && <p className="theme-alert text-sm" role="alert">{error}</p>}

      <div className="booking-card-actions">
        <Link className="booking-detail-link" to={`/bookings/${booking.id}`}>
          View Details <ArrowUpRight size={15} aria-hidden="true" />
        </Link>
        {role === 'customer' && booking.canReview && (
          <Link className="booking-detail-link" to={`/bookings/${booking.id}#booking-review`}>
            <Star size={15} aria-hidden="true" /> Rating &amp; review
          </Link>
        )}
        {actions.length > 0 && (
          <div className="booking-action-group">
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
      </div>
    </li>
  )
}
