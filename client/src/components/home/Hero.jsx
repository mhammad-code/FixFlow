// Introduce FixFlow and take visitors to the service directory.
import { Link } from 'react-router-dom'
import workshopPhoto from '../../assets/images/aa-dil-faisalabad-2598290.jpg'

export default function Hero() {
  return (
    <section className="hero" aria-labelledby="hero-title">
      <h1 id="hero-title">Expert help,<br />right at <em>home.</em></h1>
      <p>Find skilled professionals for your everyday home repairs and maintenance needs.</p>
      <Link className="hero-cta" to="/services">Book a Service</Link>

      {/* Coordinates scale with the photo so the two rounded steps follow the copy. */}
      <svg width="0" height="0" aria-hidden="true" className="absolute">
        <defs>
          <clipPath id="hero-steps" clipPathUnits="objectBoundingBox">
            <path d="M .32 0 H .955 C .98 0 1 .035 1 .08
              V .92 C 1 .965 .98 1 .955 1
              H .045 C .02 1 0 .965 0 .92
              V .655 C 0 .61 .02 .575 .045 .575
              H .09 C .115 .575 .135 .54 .135 .495
              V .435 C .135 .39 .155 .355 .18 .355
              H .23 C .255 .355 .275 .32 .275 .275
              V .08 C .275 .035 .295 0 .32 0 Z" />
          </clipPath>
        </defs>
      </svg>
      <div className="hero-photo">
        <img
          src={workshopPhoto}
          alt="Two technicians working together at a repair bench in Faisalabad"
          width="2600" height="1734" fetchPriority="high"
        />
      </div>
    </section>
  )
}
