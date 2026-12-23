// Present one booking summary with links to details and allowed role-specific actions.
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import { updateBookingStatus } from '../../api/bookingApi.js'
import StatusBadge from './StatusBadge.jsx'

const PKT_FORMAT = new Intl.DateTimeFormat('en-PK', {
  timeZone: 'Asia/Karachi',
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
})

function getAllowedActions(booking, role) {
  const startsInFuture = new Date(booking.scheduledAt).getTime() > Date.now()
  if (role === 'customer') {
    if ((booking.status === 'pending' || booking.status === 'accepted') && startsInFuture) {
      return [{ action: 'cancel', label: 'Cancel', style: 'secondary' }]
    }
    return []
  }
  if (role === 'worker') {
    if (booking.status === 'pending') {
      const actions = []
      if (startsInFuture) actions.push({ action: 'accept', label: 'Accept', style: 'primary' })
      actions.push({ action: 'reject', label: 'Reject', style: 'secondary' })
      return actions
    }
    if (booking.status === 'accepted' && !startsInFuture) {
      return [{ action: 'start', label: 'Start Job', style: 'primary' }]
    }
    if (booking.status === 'in_progress') {
      return [{ action: 'complete', label: 'Complete', style: 'primary' }]
    }
  }
  return []
}

export default function BookingCard({ booking, role, onUpdated }) {
  const [busyAction, setBusyAction] = useState('')
  const [error, setError] = useState('')
  const actions = getAllowedActions(booking, role)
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
        <StatusBadge status={booking.status} overdue={booking.overdue} />
      </div>

      {error && <p className="theme-alert text-sm" role="alert">{error}</p>}

      <div className="booking-card-actions">
        <Link className="booking-detail-link" to={`/bookings/${booking.id}`}>
          View Details <ArrowUpRight size={15} aria-hidden="true" />
        </Link>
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
