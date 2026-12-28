// Render the approved homepage sections beneath the shared navbar.
import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import Hero from '../components/home/Hero.jsx'
import PopularServices from '../components/home/PopularServices.jsx'
import FeaturedProfessionals from '../components/home/FeaturedProfessionals.jsx'
import HowItWorks from '../components/home/HowItWorks.jsx'
import BecomeProfessional from '../components/home/BecomeProfessional.jsx'
import { useSmoothScroll } from '../hooks/useSmoothScroll.js'

export default function Home() {
  const location = useLocation()
  useSmoothScroll()

  useEffect(() => {
    if (!['#how-it-works', '#become-a-professional'].includes(location.hash)) return

    const section = document.getElementById(location.hash.slice(1))
    if (!section) return
    section.focus({ preventScroll: true })
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const behavior = reducedMotion ? 'instant' : 'smooth'
    section.scrollIntoView({ behavior })

    // Follow the anchor if loading cards above it push the target out of view.
    let previousTop = section.offsetTop
    const observer = new ResizeObserver(() => {
      const movedDown = section.offsetTop > previousTop
      previousTop = section.offsetTop
      if (movedDown && document.activeElement === section && section.getBoundingClientRect().bottom > window.innerHeight) {
        section.scrollIntoView({ behavior })
      }
    })
    observer.observe(section.parentElement)
    return () => observer.disconnect()
  }, [location])

  return (
    <main>
      <link rel="canonical" href="https://www.fixflowpk.click/" />
      <Hero />
      <PopularServices />
      <FeaturedProfessionals />
      <HowItWorks />
      <BecomeProfessional />
    </main>
  )
}
