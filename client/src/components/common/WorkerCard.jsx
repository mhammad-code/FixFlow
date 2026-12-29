// Present one public worker summary with a link to the profile.
import { ArrowUpRight, MapPin, Star } from 'lucide-react'
import { Link } from 'react-router-dom'

// Only use locally supplied worker portraits. Never load arbitrary profile URLs.
const portraits = import.meta.glob('../../assets/images/worker-*.{jpg,jpeg,png,webp}', {
  eager: true,
  import: 'default',
})

export function WorkerAvatar({ name, imageKey, photoUrl }) {
  const photo = photoUrl || portraits['../../assets/images/' + imageKey]
  const words = (name || '').trim().split(/\s+/)
  const initials = (words[0][0] || '?') + (words.length > 1 ? words.at(-1)[0] : '')
  return (
    <span className="worker-avatar" aria-hidden="true">
      {initials.toUpperCase()}
      {photo && <img loading="lazy" decoding="async" key={photo} src={photo} alt="" onError={event => { event.currentTarget.hidden = true }} />}
    </span>
  )
}

export default function WorkerCard({ worker }) {
  const { name, profession, area, city, experienceYears, visitFeePKR, rating, reviewCount } = worker

  if (worker.upcoming) {
    return (
      <article className="worker-card">
        <div className="worker-summary">
          <WorkerAvatar name={name} />
          <div><h3>{name}</h3><p>{profession}</p></div>
        </div>
        <div className="worker-footer"><p>Bookings opening soon</p></div>
      </article>
    )
  }

  return (
    <article className="worker-card">
      <div className="worker-summary">
        <WorkerAvatar name={name} imageKey={worker.imageKey} photoUrl={worker.photoUrl} />
        <div>
          <h3>{name}</h3>
          <p>{profession}{experienceYears != null && (
            <> &middot; {experienceYears} {experienceYears === 1 ? 'year' : 'years'}</>
          )}</p>
          {(area || city) && (
            <p className="worker-location">
              <MapPin size={14} aria-hidden="true" />
              {[area, city].filter(Boolean).join(', ')}
            </p>
          )}
        </div>
        <span className="worker-rating">
          {reviewCount ? (
            <>
              <Star size={15} fill="currentColor" aria-hidden="true" />
              {rating.toFixed(1)} <span className="sr-only">out of 5, </span>
              <span>({reviewCount}<span className="sr-only"> reviews</span>)</span>
            </>
          ) : <span className="worker-new">New</span>}
        </span>
      </div>
      <div className="worker-footer">
        <p>Visit fee <strong>{visitFeePKR == null ? '[Fee pending]' : 'PKR ' + visitFeePKR.toLocaleString('en-PK')}</strong></p>
        <Link to={'/workers/' + worker.id} aria-label={'View Profile for ' + name}>
          View Profile <ArrowUpRight size={17} aria-hidden="true" />
        </Link>
      </div>
    </article>
  )
}
