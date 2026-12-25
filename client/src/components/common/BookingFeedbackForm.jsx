// Let the booking customer send private feedback to the admin team.
import { useState } from 'react'
import { CircleCheck } from 'lucide-react'
import { sendBookingFeedback } from '../../api/bookingApi.js'

const TYPES = [
  { value: 'complaint', label: 'Report a problem' },
  { value: 'suggestion', label: 'Share a suggestion' },
]

export default function BookingFeedbackForm({ bookingId, submittedKinds, onSubmitted }) {
  const [selected, setSelected] = useState('complaint')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [sent, setSent] = useState(false)
  const available = TYPES.filter(type => !submittedKinds.includes(type.value))
  const kind = available.find(type => type.value === selected)?.value || available[0]?.value

  async function handleFeedbackSubmit(event) {
    event.preventDefault()
    if (busy || !kind) return
    setBusy(true)
    setError('')
    setSent(false)
    try {
      const feedback = await sendBookingFeedback(bookingId, { kind, message })
      setMessage('')
      setSent(true)
      onSubmitted(feedback.kind)
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Could not send feedback. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="detail-card">
      <h2>Private feedback</h2>
      <p className="theme-muted mt-2">Send a booking concern or suggestion directly to FixFlow admins.</p>
      {submittedKinds.length > 0 && (
        <p className="theme-muted mt-2">
          Already sent: {submittedKinds.join(', ')}.
        </p>
      )}
      {kind && (
        <form className="booking-form booking-feedback-form" onSubmit={handleFeedbackSubmit}>
          <div className="booking-field">
            <label htmlFor="booking-feedback-type">Feedback type</label>
            <select id="booking-feedback-type" value={kind} onChange={event => setSelected(event.target.value)} disabled={busy}>
              {available.map(type => <option key={type.value} value={type.value}>{type.label}</option>)}
            </select>
          </div>
          <div className="booking-field">
            <label htmlFor="booking-feedback-message">Message</label>
            <textarea id="booking-feedback-message" rows={4} minLength={10} maxLength={1000} required
              value={message} onChange={event => setMessage(event.target.value)} disabled={busy} />
          </div>
          {error && <p className="auth-error" role="alert">{error}</p>}
          <button className="booking-btn-primary" type="submit" disabled={busy}>
            {busy ? 'Sending…' : 'Send private feedback'}
          </button>
        </form>
      )}
      <div role="status">
        {sent && (
          <p className="booking-feedback-success">
            <CircleCheck size={20} aria-hidden="true" />
            <span><strong>Feedback sent.</strong> FixFlow admins can now review your message.</span>
          </p>
        )}
      </div>
    </section>
  )
}
