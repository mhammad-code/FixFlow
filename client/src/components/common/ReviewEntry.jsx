// Display a saved review with its author, rating, date and written comment.
import { Star } from 'lucide-react'

const REVIEW_DATE = new Intl.DateTimeFormat('en-PK', {
  timeZone: 'Asia/Karachi',
  day: 'numeric',
  month: 'short',
  year: 'numeric',
})

export default function ReviewEntry({ review, author, showStars = true }) {
  return (
    <div className="review-entry">
      <div className="review-entry-header">
        <div className="review-entry-author">
          <strong>{author}</strong>
          {review.createdAt && (
            <time dateTime={review.createdAt}>{REVIEW_DATE.format(new Date(review.createdAt))}</time>
          )}
        </div>
        <div className="review-entry-score">
          {showStars && (
            <span className="rating-display" aria-hidden="true">
              {[1, 2, 3, 4, 5].map(value => (
                <Star key={value} size={16} fill={value <= review.rating ? 'currentColor' : 'none'} />
              ))}
            </span>
          )}
          <strong>{review.rating} out of 5</strong>
        </div>
      </div>
      {review.comment && (
        <div className="review-entry-comment">
          <span>Written review</span>
          <blockquote>{review.comment}</blockquote>
        </div>
      )}
    </div>
  )
}
