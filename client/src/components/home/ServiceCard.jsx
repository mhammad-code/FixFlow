// Render one framed photographic category card linking to its filtered directory URL.
import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function ServiceCard({ category, photo, tone, index }) {
  return (
    <Link
      className={`service-card service-tone-${tone}`}
      to={'/services?category=' + encodeURIComponent(category.slug)}
    >
      <span className="service-card-frame">
        <span className="service-card-photo">
          <img loading="lazy" decoding="async" src={photo} alt="" data-service={category.slug} />
        </span>
        <span className="service-card-scrim" aria-hidden="true" />
        <span className="service-card-index" aria-hidden="true">
          {String(index).padStart(2, '0')}
        </span>
        <span className="service-card-arrow" aria-hidden="true">
          <ArrowUpRight size={18} strokeWidth={2.2} />
        </span>
        <span className="service-card-label">{category.name}</span>
      </span>
    </Link>
  )
}
