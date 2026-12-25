// Let administrators monitor totals, approve or reject workers, view users and inspect bookings.
import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { BriefcaseBusiness, Check, UserRound, X } from 'lucide-react'
import { useAuth } from '../../context/AuthContext.jsx'
import { getAdminFeedback, getAdminUsers, getAdminWorkers, updateWorkerApproval } from '../../api/adminApi.js'
import { getDashboard } from '../../api/dashboardApi.js'
import { listBookings } from '../../api/bookingApi.js'
import StatusBadge from '../../components/common/StatusBadge.jsx'
import BookingCard from '../../components/common/BookingCard.jsx'
import { WorkerAvatar } from '../../components/common/WorkerCard.jsx'

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

const SECTIONS = [
  { key: 'applications', label: 'Worker Applications' },
  { key: 'bookings', label: 'Bookings' },
  { key: 'users', label: 'Users' },
  { key: 'feedback', label: 'Feedback' },
]

const APPROVAL_TABS = [
  { key: 'pending', label: 'Pending' },
  { key: 'approved', label: 'Approved' },
  { key: 'rejected', label: 'Rejected' },
  { key: '', label: 'All' },
]

const BOOKING_FILTERS = [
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

const USER_FILTERS = [
  { role: 'customer', label: 'Customers', icon: UserRound, emptyMessage: 'No customers found.' },
  { role: 'worker', label: 'Workers', icon: BriefcaseBusiness, emptyMessage: 'No workers found.' },
]

export default function AdminDashboard() {
  const { user, restoreSession } = useAuth()
  const [section, setSection] = useState('applications')
  const [summary, setSummary] = useState(null)
  const [workers, setWorkers] = useState([])
  const [users, setUsers] = useState([])
  const [userRole, setUserRole] = useState('customer')
  const [bookings, setBookings] = useState([])
  const [bookingStatus, setBookingStatus] = useState('')
  const [feedback, setFeedback] = useState([])
  const [activeTab, setActiveTab] = useState('pending')
  const [status, setStatus] = useState('loading')
  const [busyId, setBusyId] = useState('')
  const [rejectingId, setRejectingId] = useState('')
  const [reason, setReason] = useState('')
  const [error, setError] = useState('')
  const userFilter = USER_FILTERS.find(filter => filter.role === userRole)

  const loadSummary = useCallback(async () => {
    try {
      const data = await getDashboard('admin')
      setSummary(data)
    } catch (err) {
      if ([401, 403].includes(err.response?.status)) restoreSession()
    }
  }, [restoreSession])

  const loadSectionData = useCallback(async (signal) => {
    setError('')
    setStatus('loading')
    try {
      if (section === 'applications') {
        const data = await getAdminWorkers(activeTab, signal)
        setWorkers(data)
      } else if (section === 'users') {
        const data = await getAdminUsers(userRole, signal)
        if (signal?.aborted) return
        setUsers(data)
      } else if (section === 'bookings') {
        const data = await listBookings(bookingStatus ? { status: bookingStatus } : undefined, signal)
        if (signal?.aborted) return
        setBookings(data)
      } else if (section === 'feedback') {
        const data = await getAdminFeedback(signal)
        setFeedback(data)
      }
      setStatus('ready')
    } catch (err) {
      if (signal?.aborted) return
      if ([401, 403].includes(err.response?.status)) restoreSession()
      else {
        setError('Could not load admin data. Please retry.')
        setStatus('error')
      }
    }
  }, [section, activeTab, userRole, bookingStatus, restoreSession])

  useEffect(() => {
    loadSummary()
  }, [loadSummary])

  useEffect(() => {
    const controller = new AbortController()
    loadSectionData(controller.signal)
    return () => controller.abort()
  }, [loadSectionData])

  async function handleApprove(workerId) {
    setBusyId(workerId)
    setError('')
    try {
      await updateWorkerApproval(workerId, { approval: 'approved' })
      await Promise.all([loadSummary(), loadSectionData()])
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Could not approve worker.')
    } finally {
      setBusyId('')
    }
  }

  async function handleRejectSubmit(event, workerId) {
    event.preventDefault()
    setBusyId(workerId)
    setError('')
    try {
      await updateWorkerApproval(workerId, { approval: 'rejected', rejectionReason: reason })
      setRejectingId('')
      setReason('')
      await Promise.all([loadSummary(), loadSectionData()])
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Could not reject worker.')
    } finally {
      setBusyId('')
    }
  }

  return (
    <main className="dashboard-page">
      <header className="dashboard-header">
        <div>
          <h1 className="dashboard-title">
            Admin <em>Dashboard.</em>
          </h1>
          <p className="theme-muted mt-1">Signed in as {user?.name}. Manage worker approvals, users and bookings.</p>
        </div>
        <div className="filter-tabs" role="tablist" aria-label="Admin sections">
          {SECTIONS.map(item => (
            <button
              key={item.key}
              type="button"
              role="tab"
              aria-selected={section === item.key}
              className={section === item.key ? 'filter-tab is-active' : 'filter-tab'}
              onClick={() => {
                if (item.key !== section) setStatus('loading')
                setSection(item.key)
                setRejectingId('')
                setReason('')
              }}
            >
              {item.label}
            </button>
          ))}
        </div>
      </header>

      <section className="stat-grid" aria-label="Platform summary">
        <article className="stat-card stat-tone-sky">
          <span>Total users</span>
          <strong>{summary?.users?.total ?? 0}</strong>
        </article>
        <article className="stat-card stat-tone-butter">
          <span>Pending workers</span>
          <strong>{summary?.workers?.pending ?? 0}</strong>
        </article>
        <article className="stat-card stat-tone-sage">
          <span>Approved workers</span>
          <strong>{summary?.workers?.approved ?? 0}</strong>
        </article>
        <article className="stat-card stat-tone-orange">
          <span>Total bookings</span>
          <strong>{summary?.counts?.total ?? 0}</strong>
        </article>
        <article className="stat-card stat-highlight stat-tone-orange">
          <span>Completed fees</span>
          <strong>PKR {(summary?.completedFeesPKR ?? 0).toLocaleString('en-PK')}</strong>
        </article>
      </section>

      {section === 'applications' && (
        <section className="detail-card">
          <div className="dashboard-section-head">
            <h2>Worker applications</h2>
            <div className="filter-tabs" role="tablist" aria-label="Filter applications by approval status">
              {APPROVAL_TABS.map(tab => (
                <button
                  key={tab.key || 'all'}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === tab.key}
                  className={activeTab === tab.key ? 'filter-tab is-active' : 'filter-tab'}
                  onClick={() => {
                    setActiveTab(tab.key)
                    setRejectingId('')
                    setReason('')
                  }}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {error && <p className="auth-error mt-4" role="alert">{error}</p>}
          {status === 'loading' && <p className="theme-muted mt-4" role="status">Loading applications...</p>}
          {status === 'error' && (
            <button type="button" className="filter-reset mt-3" onClick={() => loadSectionData()}>Retry</button>
          )}
          {status === 'ready' && workers.length === 0 && (
            <p className="theme-muted mt-4">No {activeTab || ''} worker applications found.</p>
          )}

          {status === 'ready' && workers.length > 0 && (
            <ul className="booking-list mt-4">
              {workers.map(worker => {
                const days = worker.availableWeekdays.length
                  ? worker.availableWeekdays.slice().sort((a, b) => a - b).map(d => WEEKDAYS[d]).join(', ')
                  : 'Not set'
                const isRejecting = rejectingId === worker.id

                return (
                  <li key={worker.id} className="booking-card">
                    <div className="booking-card-top">
                      {worker.photoUrl && <WorkerAvatar name={worker.name} photoUrl={worker.photoUrl} />}
                      <div>
                        <strong>{worker.name}</strong>
                        <span className="theme-muted text-sm"> &middot; {worker.email}</span>
                        <p className="theme-muted text-sm mt-1">
                          {worker.profession || '[No service set]'}
                          {' '}&middot; {[worker.area, worker.city].filter(Boolean).join(', ') || '[No location set]'}
                          {' '}&middot; {worker.visitFeePKR != null ? `PKR ${worker.visitFeePKR.toLocaleString('en-PK')}` : '[No fee]'}
                        </p>
                        <p className="theme-muted text-sm mt-1">
                          Days: {days} &middot; {worker.complete ? 'Profile complete' : 'Profile incomplete'}
                          {!worker.photoUrl && ' · Photo missing'}
                        </p>
                        {worker.bio && <p className="text-sm mt-1">{worker.bio}</p>}
                        {worker.approval === 'rejected' && worker.rejectionReason && (
                          <p className="theme-alert text-sm mt-2">Reason: {worker.rejectionReason}</p>
                        )}
                      </div>
                      <StatusBadge status={worker.approval} />
                    </div>

                    {!isRejecting ? (
                      <div className="booking-card-actions">
                        <span className="theme-muted text-sm">
                          Availability: {worker.available ? 'ON' : 'OFF'}
                        </span>
                        <div className="booking-action-group">
                          {worker.approval !== 'approved' && (
                            <button
                              type="button"
                              className="booking-btn-primary"
                              disabled={busyId === worker.id}
                              onClick={() => handleApprove(worker.id)}
                            >
                              <Check size={14} className="inline mr-1" aria-hidden="true" />
                              {busyId === worker.id ? 'Saving...' : 'Approve'}
                            </button>
                          )}
                          {worker.approval !== 'rejected' && (
                            <button
                              type="button"
                              className="booking-btn-secondary"
                              disabled={busyId === worker.id}
                              onClick={() => {
                                setRejectingId(worker.id)
                                setReason(worker.rejectionReason || '')
                                setError('')
                              }}
                            >
                              <X size={14} className="inline mr-1" aria-hidden="true" />
                              Reject
                            </button>
                          )}
                        </div>
                      </div>
                    ) : (
                      <form className="admin-reject-form" onSubmit={event => handleRejectSubmit(event, worker.id)}>
                        <label htmlFor={`reason-${worker.id}`}>Rejection reason</label>
                        <input
                          id={`reason-${worker.id}`}
                          type="text"
                          minLength={3}
                          maxLength={300}
                          placeholder="Explain what the worker needs to update..."
                          value={reason}
                          onChange={event => setReason(event.target.value)}
                          required
                        />
                        <div className="booking-action-group">
                          <button type="submit" className="booking-btn-primary" disabled={busyId === worker.id}>
                            {busyId === worker.id ? 'Rejecting...' : 'Confirm Reject'}
                          </button>
                          <button
                            type="button"
                            className="booking-btn-secondary"
                            onClick={() => {
                              setRejectingId('')
                              setReason('')
                            }}
                          >
                            Cancel
                          </button>
                        </div>
                      </form>
                    )}
                  </li>
                )
              })}
            </ul>
          )}
        </section>
      )}

      {section === 'bookings' && (
        <section className="detail-card">
          <h2>Bookings</h2>
          <div className="filter-tabs mt-4" role="group" aria-label="Filter bookings by status">
            {BOOKING_FILTERS.map(({ key, label }) => (
              <button
                key={key || 'all'}
                type="button"
                className={bookingStatus === key ? 'filter-tab is-active' : 'filter-tab'}
                aria-pressed={bookingStatus === key}
                onClick={() => {
                  if (bookingStatus === key) return
                  setStatus('loading')
                  setBookingStatus(key)
                }}
              >
                {label}
              </button>
            ))}
          </div>
          {status === 'error' && error && <p className="auth-error mt-4" role="alert">{error}</p>}
          {status === 'loading' && <p className="theme-muted mt-4" role="status">Loading bookings...</p>}
          {status === 'ready' && bookings.length === 0 && (
            <p className="theme-muted mt-4">{bookingStatus ? 'No bookings match this status.' : 'No bookings found yet.'}</p>
          )}
          {status === 'ready' && bookings.length > 0 && (
            <ul className="booking-list mt-4">
              {bookings.map(item => (
                <BookingCard key={item.id} booking={item} role="admin" />
              ))}
            </ul>
          )}
        </section>
      )}

      {section === 'feedback' && (
        <section className="detail-card">
          <h2>Recent customer feedback</h2>
          {error && <p className="auth-error mt-4" role="alert">{error}</p>}
          {status === 'loading' && <p className="theme-muted mt-4" role="status">Loading feedback...</p>}
          {status === 'ready' && feedback.length === 0 && (
            <p className="theme-muted mt-4">No feedback received yet.</p>
          )}
          {status === 'ready' && feedback.length > 0 && (
            <ul className="booking-list mt-4">
              {feedback.map(item => (
                <li key={item.id} className="booking-card">
                  <div className="booking-card-top">
                    <strong>{item.customerName || 'Customer'} · {item.workerName || 'Worker'}</strong>
                    <StatusBadge status={item.kind} />
                  </div>
                  <p className="profile-bio">{item.message}</p>
                  <Link className="booking-detail-link" to={`/bookings/${item.bookingId}`}>View booking</Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      {section === 'users' && (
        <section className="detail-card">
          <div className="dashboard-section-head">
            <h2>Users directory</h2>
            <div className="filter-tabs" role="group" aria-label="Filter users by role">
              {USER_FILTERS.map(({ role, label, icon: Icon }) => (
                <button
                  key={role}
                  type="button"
                  className={`filter-tab directory-role-button${userRole === role ? ' is-active' : ''}`}
                  aria-pressed={userRole === role}
                  aria-controls="admin-user-directory-results"
                  onClick={() => {
                    if (userRole === role) return
                    setStatus('loading')
                    setError('')
                    setUserRole(role)
                  }}
                >
                  <Icon size={16} aria-hidden="true" />
                  <span>{label}</span>
                </button>
              ))}
            </div>
          </div>
          <div id="admin-user-directory-results" className="mt-4">
            {status === 'error' && error && <p className="auth-error" role="alert">{error}</p>}
            {status === 'loading' && <p className="theme-muted" role="status">Loading {userFilter.label.toLowerCase()}...</p>}
            {status === 'ready' && (
              users.length ? (
                <ul className="booking-list" aria-label={userFilter.label}>
                  {users.map(account => (
                    <li key={account.id} className="booking-card-top booking-card">
                      <div className="min-w-0 wrap-anywhere">
                        <strong>{account.name}</strong>
                        <p className="theme-muted text-sm">{account.email}</p>
                      </div>
                      <StatusBadge status={account.role} />
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="theme-muted">{userFilter.emptyMessage}</p>
              )
            )}
          </div>
        </section>
      )}
    </main>
  )
}
