// Show up to three approved, available professionals with editorial styling and scroll reveal.
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { getWorkers } from '../../api/workerApi.js'
import WorkerCard from '../common/WorkerCard.jsx'

gsap.registerPlugin(ScrollTrigger)

export default function FeaturedProfessionals() {
  const sectionRef = useRef(null)
  const [workers, setWorkers] = useState([])
  const [message, setMessage] = useState('Loading professionals...')

  useEffect(() => {
    const controller = new AbortController()

    async function loadProfessionals() {
      try {
        const results = await getWorkers(controller.signal)
        setWorkers(results.slice(0, 3))
        setMessage(results.length ? '' : 'No professionals are available right now. Please check back later.')
      } catch {
        if (!controller.signal.aborted) {
          setMessage('Could not load professionals. Please refresh the page to try again.')
        }
      }
    }

    loadProfessionals()
    return () => controller.abort()
  }, [])

  useEffect(() => {
    const root = sectionRef.current
    if (!root || workers.length === 0) return

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReduced) return

    const scroller = root.closest('.app-shell')
    const useCustomScroller = window.matchMedia('(max-width: 63.99rem)').matches && scroller

    const ctx = gsap.context(() => {
      gsap.from('.featured-header > *', {
        y: 22,
        autoAlpha: 0,
        duration: 0.7,
        stagger: 0.08,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: root,
          scroller: useCustomScroller ? scroller : undefined,
          start: 'top 85%',
          once: true,
        },
      })

      gsap.from('.featured-grid > li', {
        y: 30,
        autoAlpha: 0,
        duration: 0.65,
        stagger: 0.1,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '.featured-grid',
          scroller: useCustomScroller ? scroller : undefined,
          start: 'top 85%',
          once: true,
        },
      })
    }, root)

    return () => ctx.revert()
  }, [workers])

  return (
    <section ref={sectionRef} className="featured-professionals" aria-labelledby="featured-title">
      <div className="featured-header">
        <div>
          <p className="featured-eyebrow">Verified local experts ready for home visits.</p>
          <h2 id="featured-title">
            FEATURED <em>PROFESSIONALS</em>
          </h2>
        </div>
        <Link className="featured-view-all" to="/services">
          View all <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </div>

      {message ? (
        <p className="featured-status" role="status">{message}</p>
      ) : (
        <ul className="featured-grid">
          {workers.map(worker => (
            <li key={worker.id}>
              <WorkerCard worker={worker} />
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
