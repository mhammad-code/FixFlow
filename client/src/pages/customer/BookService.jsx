// Let signed-in customers choose a slot, enter visit details and submit a pending booking.
import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, CheckCircle2 } from 'lucide-react'
import { getWorker } from '../../api/workerApi.js'
import { createBooking } from '../../api/bookingApi.js'
import SlotPicker from '../../components/common/SlotPicker.jsx'

const NO_WORKING_DAYS = []

export default function BookService() {
  const { workerId } = useParams()
  const navigate = useNavigate()
  const [worker, setWorker] = useState(null)
  const [loadState, setLoadState] = useState('loading')
  const [selectedSlot, setSelectedSlot] = useState('')
  const [address, setAddress] = useState('')
  const [issue, setIssue] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [refreshKey, setRefreshKey] = useState(0)
  const workerPath = `/workers/${encodeURIComponent(workerId)}`

  const handleSelectSlot = useCallback(slot => {
    setSelectedSlot(slot)
    // SlotPicker clears the selection on reload. Keep the conflict message visible.
    if (slot) setError('')
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    setLoadState('loading')
    getWorker(workerId, controller.signal)
      .then(data => {
        setWorker(data)
        setLoadState('ready')
      })
      .catch(err => {
        if (controller.signal.aborted) return
        setLoadState(err.response?.status === 404 ? 'not_found' : 'error')
      })
    return () => controller.abort()
  }, [workerId])

  async function handleSubmit(event) {
    event.preventDefault()
    if (busy) return
    if (!selectedSlot) {
      setError('Please select an available time slot.')
      return
    }
    setBusy(true)
    setError('')
    try {
      await createBooking({
        workerId,
        scheduledAt: selectedSlot,
        address,
        issue,
      })
      navigate('/customer', { replace: true })
    } catch (err) {
      const message = err.response?.data?.error?.message || 'Could not confirm booking. Please try again.'
      setError(message)
      if (err.response?.status === 409) {
        setSelectedSlot('')
        setRefreshKey(key => key + 1)
      }
    } finally {
      setBusy(false)
    }
  }

  const backLink = (
    <Link className="profile-back-link" to={workerPath}>
      <ArrowLeft size={18} aria-hidden="true" />
      <span>Back to worker profile</span>
    </Link>
  )

  if (loadState === 'loading') {
    return (
      <main className="detail-page book-service-page">
        {backLink}
        <h1 className="booking-title">Book a <em>Service.</em></h1>
        <p className="theme-muted mt-3" role="status">Loading booking form…</p>
      </main>
    )
  }

  if (loadState !== 'ready') {
    return (
      <main className="detail-page book-service-page">
        {backLink}
        <section className="detail-card">
          <h1>{loadState === 'not_found' ? 'Professional unavailable' : 'Could not load booking form'}</h1>
          <p className="theme-muted mt-2">Return to the worker profile or choose another professional.</p>
          <Link className="profile-secondary-link mt-5" to="/services">Browse services</Link>
        </section>
      </main>
    )
  }

  return (
    <main className="detail-page book-service-page">
      {backLink}

      <section className="detail-card booking-card-shell">
        <div className="booking-header">
          <div>
            <h1 className="booking-title">
              Book a <em>Service.</em>
            </h1>
            <p className="theme-muted mt-1">
              <strong>{worker.name}</strong> &middot; {[worker.profession, worker.area, worker.city].filter(Boolean).join(', ')}
            </p>
          </div>
          <div className="booking-fee-pill">
            <span>Visit fee</span>
              <strong>{worker.visitFeePKR == null ? 'Fee unavailable' : `PKR ${worker.visitFeePKR.toLocaleString('en-PK')}`}</strong>
          </div>
        </div>

        <form className="booking-form" onSubmit={handleSubmit}>
          <SlotPicker
            workerId={worker.id}
            availableWeekdays={worker.availableWeekdays ?? NO_WORKING_DAYS}
            selectedSlot={selectedSlot}
            onSelect={handleSelectSlot}
            refreshKey={refreshKey}
          />

          <div className="booking-field">
            <label htmlFor="booking-address">Service address</label>
            <input
              id="booking-address"
              name="address"
              type="text"
              autoComplete="street-address"
              minLength={5}
              maxLength={300}
              placeholder="House/Flat, street, block and area"
              value={address}
              onChange={event => setAddress(event.target.value)}
              required
            />
          </div>

          <div className="booking-field">
            <label htmlFor="booking-issue">Describe the issue</label>
            <textarea
              id="booking-issue"
              name="issue"
              rows={4}
              minLength={5}
              maxLength={500}
              placeholder="Briefly explain what needs repair or maintenance"
              value={issue}
              onChange={event => setIssue(event.target.value)}
              required
            />
          </div>

          <p className="theme-muted text-sm">
            Payment is cash after service. Materials and extra work are agreed separately.
          </p>

          {error && <p className="auth-error" role="alert">{error}</p>}

          <button className="auth-action booking-submit" type="submit" disabled={busy || !selectedSlot}>
            <CheckCircle2 size={18} aria-hidden="true" />
            {busy ? 'Sending request...' : 'Send booking request'}
          </button>
        </form>
      </section>
    </main>
  )
}
