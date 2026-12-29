// Present the full-viewport FixFlow hero with GSAP entrance and animated CTA.
import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import gsap from 'gsap'
import mediumRepairPhoto from '../../assets/images/home-repair-960.webp'
import homeRepairPhoto from '../../assets/images/hero-home-repair-15406536.webp'
import homeRepairPhotoMobile from '../../assets/images/hero-home-repair-15406536-mobile.webp'

export default function Hero() {
  const heroRef = useRef(null)

  useEffect(() => {
    const root = heroRef.current
    if (!root) return

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReduced) return

    const ctx = gsap.context(() => {
      gsap.from('.hero-photo-img', {
        scale: 1.09,
        duration: 1.15,
        ease: 'power3.out',
      })

      gsap.from('.hero-line-inner', {
        yPercent: 118,
        duration: 0.95,
        stagger: 0.1,
        delay: 0.12,
        ease: 'expo.out',
      })

      gsap.from('.hero-cta-link', {
        y: 18,
        autoAlpha: 0,
        duration: 0.7,
        delay: 0.42,
        ease: 'power3.out',
      })
    }, root)

    return () => ctx.revert()
  }, [])

  return (
    <section ref={heroRef} className="hero-section" aria-labelledby="hero-title">
      <div className="hero-bg">
        <picture className="hero-picture">
          <source media="(max-width: 767px)" srcSet={homeRepairPhotoMobile} width="660" height="1065" />
          <img
            className="hero-photo-img"
            src={homeRepairPhoto} srcSet={`${mediumRepairPhoto} 960w, ${homeRepairPhoto} 1920w`} sizes="100vw"
            alt="A tradesperson using a drill to repair an interior wall"
            width="1920"
            height="1440"
            fetchPriority="high"
          />
        </picture>
        <div className="hero-scrim" aria-hidden="true" />
      </div>

      <div className="hero-content">
        <h1 id="hero-title" className="hero-title">
          <span className="hero-line">
            <span className="hero-line-inner">EXPERT HELP,</span>
          </span>
          <span className="hero-line">
            <span className="hero-line-inner">
              RIGHT AT <em>HOME.</em>
            </span>
          </span>
        </h1>

        <Link className="hero-cta-link" to="/services">
          <span className="hero-cta-text">
            Book a Service
            <svg viewBox="0 0 120 10" preserveAspectRatio="none" aria-hidden="true">
              <path d="M2 7 Q38 1 68 6 T118 4" pathLength="1" />
            </svg>
          </span>
        </Link>
      </div>
    </section>
  )
}
