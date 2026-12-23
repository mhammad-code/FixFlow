// Link each available homepage service to its directory filter.
import { useEffect, useState } from 'react'
import { getCategories } from '../../api/categoryApi.js'
import ServiceCard from './ServiceCard.jsx'

import electrician from '../../assets/images/service-electrician.jpg'
import plumber from '../../assets/images/service-plumber.jpg'
import acRepair from '../../assets/images/service-ac-repair.jpg'
import carpenter from '../../assets/images/service-carpenter.jpg'
import painter from '../../assets/images/service-painter.jpg'
import cleaning from '../../assets/images/service-cleaning.jpg'

// The keys define display order. Labels and availability come from MongoDB.
const servicePhotos = {
  electrical: electrician,
  plumbing: plumber,
  'ac-repair': acRepair,
  carpentry: carpenter,
  painting: painter,
  cleaning,
}

export default function PopularServices() {
  const [services, setServices] = useState([])
  const [message, setMessage] = useState('Loading services...')

  useEffect(() => {
    const controller = new AbortController()

    async function loadServices() {
      try {
        const categories = await getCategories(controller.signal)
        const available = Object.keys(servicePhotos)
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

  return (
    <section className="popular-services" aria-labelledby="services-title">
      <h2 id="services-title">Popular Services</h2>
      {message ? <p role="status">{message}</p> : (
        <ul>
          {services.map(category => (
            <li key={category.slug}>
              <ServiceCard category={category} photo={servicePhotos[category.slug]} />
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
