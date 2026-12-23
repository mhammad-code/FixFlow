// Show up to three eligible professionals below Popular Services.
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { getWorkers } from '../../api/workerApi.js'
import WorkerCard from '../common/WorkerCard.jsx'

export default function FeaturedProfessionals() {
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

  return (
    <section className="featured-professionals" aria-labelledby="featured-title">
      <div className="featured-header">
        <h2 id="featured-title">Featured Professionals</h2>
        <Link to="/services">View all <ArrowRight size={17} aria-hidden="true" /></Link>
      </div>
      {message ? <p role="status">{message}</p> : (
        <ul className="featured-grid">
          {workers.map(worker => (
            <li key={worker.id}><WorkerCard worker={worker} /></li>
          ))}
        </ul>
      )}
    </section>
  )
}
