// Display one approved professional's details, schedule, reviews and booking link.
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Briefcase, CalendarDays, MapPin, Star } from 'lucide-react'
import { getWorker } from '../api/workerApi.js'
import { useAuth } from '../context/AuthContext.jsx'
import { WorkerAvatar } from '../components/common/WorkerCard.jsx'

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

export default function WorkerProfile() {
  const { id } = useParams()
  const { user } = useAuth()
  const [worker, setWorker] = useState(null)
  const [status, setStatus] = useState('loading')

  useEffect(() => {
    const controller = new AbortController()
    setStatus('loading')
    getWorker(id, controller.signal)
      .then(data => {
        setWorker(data)
        setStatus('ready')
      })
      .catch(err => {
        if (controller.signal.aborted) return
        setStatus(err.response?.status === 404 ? 'not_found' : 'error')
      })
    return () => controller.abort()
  }, [id])

  if (status === 'loading') {
    return <main className="detail-page"><p className="theme-muted" role="status">Loading professional profile...</p></main>
  }

  if (status === 'not_found') {
    return (
      <main className="detail-page">
        <section className="detail-card">
          <h1>Professional not found</h1>
          <p className="theme-muted mt-2">This profile may be pending approval, unavailable, or removed.</p>
          <Link className="profile-secondary-link mt-5" to="/">
            <ArrowLeft size={16} aria-hidden="true" /> Back to Home
          </Link>
        </section>
      </main>
    )
  }

  if (status === 'error') {
    return (
      <main className="detail-page">
        <section className="detail-card">
          <h1>Could not load profile</h1>
          <p className="theme-muted mt-2">Please refresh the page and try again.</p>
          <Link className="profile-secondary-link mt-5" to="/">
            <ArrowLeft size={16} aria-hidden="true" /> Back to Home
          </Link>
        </section>
      </main>
    )
  }

  const daysText = worker.availableWeekdays?.length
    ? worker.availableWeekdays.slice().sort((a, b) => a - b).map(d => WEEKDAYS[d]).join(', ')
    : 'Not scheduled yet'

  const bookLink = user?.role === 'customer'
    ? `/book/${worker.id}`
    : !user
      ? `/login?returnTo=${encodeURIComponent('/workers/' + worker.id)}`
      : null

  return (
    <main className="detail-page">
      <Link className="profile-back-link" to="/services">
        <ArrowLeft size={16} aria-hidden="true" /> Back to Services
      </Link>

      <section className="detail-card profile-header-card">
        <div className="profile-identity">
          <WorkerAvatar name={worker.name} imageKey={worker.imageKey} photoUrl={worker.photoUrl} />
          <div className="profile-identity-body">
            <h1 className="profile-name">{worker.name}</h1>
            <p className="profile-subtitle">
              <Briefcase size={15} aria-hidden="true" />
              {worker.profession}
              {worker.experienceYears != null && (
                <> &middot; {worker.experienceYears} {worker.experienceYears === 1 ? 'year' : 'years'} experience</>
              )}
            </p>
            <div className="profile-chips">
              {(worker.area || worker.city) && (
                <span className="profile-chip">
                  <MapPin size={14} aria-hidden="true" />
                  {[worker.area, worker.city].filter(Boolean).join(', ')}
                </span>
              )}
              <span className="profile-chip">
                <CalendarDays size={14} aria-hidden="true" />
                {daysText}
              </span>
            </div>
          </div>
        </div>

        <div className="profile-booking-box">
          <div className="profile-rating-line">
            {worker.reviewCount > 0 ? (
              <span className="worker-rating">
                <Star size={16} fill="currentColor" aria-hidden="true" />
                {worker.rating.toFixed(1)} ({worker.reviewCount} {worker.reviewCount === 1 ? 'review' : 'reviews'})
              </span>
            ) : (
              <span className="worker-new">New</span>
            )}
          </div>
          <p className="profile-fee-label">Fixed visit fee</p>
          <p className="profile-fee-amount">
            {worker.visitFeePKR == null ? '[Fee pending]' : `PKR ${worker.visitFeePKR.toLocaleString('en-PK')}`}
          </p>
          <p className="theme-muted text-sm">Cash after service. Materials agreed separately.</p>

          {bookLink ? (
            <Link className="auth-action mt-5" to={bookLink}>
              <span>{user ? 'Book a Visit' : 'Log in to Book'}</span>
              <ArrowRight size={18} aria-hidden="true" />
            </Link>
          ) : (
            <p className="profile-role-note mt-4">
              Booking requires a customer account. Sign out and log in as a customer to schedule a visit.
            </p>
          )}
        </div>
      </section>

      {worker.bio && (
        <section className="detail-card">
          <h2>About</h2>
          <p className="profile-bio">{worker.bio}</p>
        </section>
      )}

      <section className="detail-card">
        <h2>Reviews</h2>
        {worker.reviews.length === 0 ? (
          <p className="theme-muted mt-2">No reviews yet.</p>
        ) : (
          <ul className="profile-reviews">
            {worker.reviews.map(review => (
              <li key={review.id}>
                <div className="profile-review-top">
                  <strong>{review.customerName}</strong>
                  <span className="worker-rating">
                    <Star size={14} fill="currentColor" aria-hidden="true" /> {review.rating}/5
                  </span>
                </div>
                {review.comment && <p className="theme-muted mt-1">{review.comment}</p>}
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  )
}
