// Render one accessible category link using its database slug.
import { Link } from 'react-router-dom'

export default function ServiceCard({ category, photo }) {
  return (
    <Link className="service-card" to={'/services?category=' + encodeURIComponent(category.slug)}>
      <span className="service-card-photo">
        <img src={photo} alt="" data-service={category.slug} />
      </span>
      <span className="service-card-label">{category.name}</span>
    </Link>
  )
}
