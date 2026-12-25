// Let a customer rate and review a completed booking once.
import { useState } from 'react'
import { Star } from 'lucide-react'
import { createReview } from '../../api/reviewApi.js'

export default function ReviewForm({ bookingId, onSubmitted }) {
  const [rating, setRating] = useState(0)
  const [comment, setComment] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(event) {
    event.preventDefault()
    if (busy || !rating) return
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
      <fieldset className="slot-group" disabled={busy} aria-describedby="review-rating-selection">
        <legend>Your rating</legend>
        <div className="rating-picker">
          {[1, 2, 3, 4, 5].map(value => (
            <label className="rating-choice" key={value}>
              <input className="sr-only" type="radio" name="rating" value={value}
                checked={rating === value} onChange={() => setRating(value)} required
                aria-label={`${value} ${value === 1 ? 'star' : 'stars'}`} />
              <span className={value <= rating ? 'rating-star is-filled' : 'rating-star'}>
                <Star size={26} aria-hidden="true" />
              </span>
            </label>
          ))}
        </div>
        <p id="review-rating-selection" className="theme-muted text-sm mt-2">
          {rating ? `${rating} out of 5 selected` : 'Choose 1 to 5 stars.'}
        </p>
      </fieldset>

      <div className="booking-field">
        <label htmlFor="review-comment">Written review</label>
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
