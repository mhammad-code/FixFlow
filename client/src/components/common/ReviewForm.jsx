// Let a customer rate and review a completed booking once.
import { useState } from 'react'
import { Star } from 'lucide-react'
import { createReview } from '../../api/reviewApi.js'

export default function ReviewForm({ bookingId, onSubmitted }) {
  const [rating, setRating] = useState(5)
  const [comment, setComment] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(event) {
    event.preventDefault()
    if (busy) return
    setBusy(true)
    setError('')
    try {
      const review = await createReview(bookingId, { rating, comment })
      if (onSubmitted) onSubmitted(review)
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Could not submit review.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <form className="booking-form" onSubmit={handleSubmit}>
      <fieldset className="slot-group">
        <legend>Your rating</legend>
        <div className="rating-picker">
          {[1, 2, 3, 4, 5].map(value => {
            const active = rating === value
            return (
              <button
                key={value}
                type="button"
                className={active ? 'slot-button is-selected' : 'slot-button'}
                aria-pressed={active}
                onClick={() => setRating(value)}
              >
                <Star size={14} fill={active ? 'currentColor' : 'none'} className="inline mr-1" aria-hidden="true" />
                {value}
              </button>
            )
          })}
        </div>
      </fieldset>

      <div className="booking-field">
        <label htmlFor="review-comment">Your review</label>
        <textarea
          id="review-comment"
          rows={3}
          minLength={3}
          maxLength={500}
          placeholder="Share how the service went..."
          value={comment}
          onChange={event => setComment(event.target.value)}
          required
        />
      </div>

      {error && <p className="theme-alert text-sm" role="alert">{error}</p>}

      <button type="submit" className="auth-action booking-submit" disabled={busy}>
        {busy ? 'Submitting...' : 'Submit Review'}
      </button>
    </form>
  )
}
