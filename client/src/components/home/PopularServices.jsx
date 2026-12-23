// Link each available homepage service to its directory filter with reference-inspired editorial cards.
import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { getCategories } from '../../api/categoryApi.js'
import ServiceCard from './ServiceCard.jsx'

import electrician from '../../assets/images/service-electrician.jpg'
import plumber from '../../assets/images/service-plumber.jpg'
import acRepair from '../../assets/images/service-ac-repair.jpg'
import carpenter from '../../assets/images/service-carpenter.jpg'
import painter from '../../assets/images/service-painter.jpg'
import cleaning from '../../assets/images/service-cleaning.jpg'

gsap.registerPlugin(ScrollTrigger)

// Keys define display order. Labels and availability always come from MongoDB.
const serviceMeta = {
  electrical: { photo: electrician, tone: 'orange' },
  plumbing: { photo: plumber, tone: 'sky' },
  'ac-repair': { photo: acRepair, tone: 'butter' },
  carpentry: { photo: carpenter, tone: 'sage' },
  painting: { photo: painter, tone: 'pink' },
  cleaning: { photo: cleaning, tone: 'lavender' },
}

export default function PopularServices() {
  const sectionRef = useRef(null)
  const [services, setServices] = useState([])
  const [message, setMessage] = useState('Loading services...')

  useEffect(() => {
    const controller = new AbortController()

    async function loadServices() {
      try {
        const categories = await getCategories(controller.signal)
        const available = Object.keys(serviceMeta)
          .map(slug => categories.find(category => category.slug === slug))
          .filter(Boolean)
        setServices(available)
        setMessage(available.length ? '' : 'No services are available right now.')
      } catch {
        if (!controller.signal.aborted) setMessage('Could not load services. Please refresh the page.')
      }
    }

    loadServices()
    return () => controller.abort()
  }, [])

  useEffect(() => {
    const root = sectionRef.current
    if (!root || services.length === 0) return

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReduced) return

    const scroller = root.closest('.app-shell')
    const useCustomScroller = window.matchMedia('(max-width: 63.99rem)').matches && scroller

    const ctx = gsap.context(() => {
      gsap.from('.popular-services-head > *', {
        y: 26,
        autoAlpha: 0,
        duration: 0.75,
        stagger: 0.08,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: root,
          scroller: useCustomScroller ? scroller : undefined,
          start: 'top 85%',
          once: true,
        },
      })

      gsap.from('.service-card-item', {
        y: 34,
        autoAlpha: 0,
        duration: 0.7,
        stagger: 0.08,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '.popular-services-grid',
          scroller: useCustomScroller ? scroller : undefined,
          start: 'top 85%',
          once: true,
        },
      })
    }, root)

    return () => ctx.revert()
  }, [services])

  return (
    <section ref={sectionRef} className="popular-services" aria-labelledby="services-title">
      <div className="popular-services-head">
        <p className="popular-services-eyebrow">
          Browse everyday home services and connect with approved professionals in your area.
        </p>
        <h2 id="services-title">
          POPULAR <em>SERVICES</em>
        </h2>
      </div>

      {message ? (
        <p className="popular-services-status" role="status">{message}</p>
      ) : (
        <ul className="popular-services-grid">
          {services.map((category, index) => (
            <li key={category.slug} className="service-card-item">
              <ServiceCard
                category={category}
                photo={serviceMeta[category.slug].photo}
                tone={serviceMeta[category.slug].tone}
                index={index + 1}
              />
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
