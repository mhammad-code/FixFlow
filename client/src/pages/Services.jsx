// Display the searchable, filterable directory of approved professionals.
import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { getCategories } from '../api/categoryApi.js'
import { getWorkers } from '../api/workerApi.js'
import FilterBar from '../components/common/FilterBar.jsx'
import WorkerCard from '../components/common/WorkerCard.jsx'

const DEFAULT_FILTERS = {
  q: '',
  category: '',
  city: '',
  area: '',
  minRating: '',
  maxFee: '',
  sort: 'rating',
}

export default function Services() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [categories, setCategories] = useState([])
  const [workers, setWorkers] = useState([])
  const [status, setStatus] = useState('loading')
  const [retryKey, setRetryKey] = useState(0)

  const filters = useMemo(() => ({
    q: searchParams.get('q') || '',
    category: searchParams.get('category') || '',
    city: searchParams.get('city') || '',
    area: searchParams.get('area') || '',
    minRating: searchParams.get('minRating') || '',
    maxFee: searchParams.get('maxFee') || '',
    sort: searchParams.get('sort') || 'rating',
  }), [searchParams])

  const hasActiveFilters = Boolean(
    filters.q ||
    filters.category ||
    filters.city ||
    filters.area ||
    filters.minRating ||
    filters.maxFee ||
    filters.sort !== 'rating'
  )

  useEffect(() => {
    const controller = new AbortController()
    getCategories(controller.signal)
      .then(data => setCategories(data))
      .catch(() => {
        // Keep the directory usable if category dropdown fails to load.
      })
    return () => controller.abort()
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    setStatus('loading')

    const params = {}
    if (filters.q.trim()) params.q = filters.q.trim()
    if (filters.category) params.category = filters.category
    if (filters.city.trim()) params.city = filters.city.trim()
    if (filters.area.trim()) params.area = filters.area.trim()
    if (filters.minRating) params.minRating = filters.minRating
    if (filters.maxFee) params.maxFee = filters.maxFee
    if (filters.sort && filters.sort !== 'rating') params.sort = filters.sort

    getWorkers(params, controller.signal)
      .then(data => {
        setWorkers(data)
        setStatus('ready')
      })
      .catch(() => {
        if (!controller.signal.aborted) setStatus('error')
      })

    return () => controller.abort()
  }, [filters, retryKey])

  function handleFilterChange(next) {
    const params = new URLSearchParams()
    Object.entries(next).forEach(([key, value]) => {
      if (value && !(key === 'sort' && value === 'rating')) {
        params.set(key, value)
      }
    })
    setSearchParams(params, { replace: true })
  }

  function handleReset() {
    handleFilterChange(DEFAULT_FILTERS)
  }

  return (
    <main className="services-page">
      <header className="services-header">
        <h1 className="services-title">
          Find a <em>Professional.</em>
        </h1>
        <p className="theme-muted">Compare approved local professionals by service, area, rating and visit fee.</p>
      </header>

      <FilterBar
        filters={filters}
        categories={categories}
        onChange={handleFilterChange}
        onReset={handleReset}
        hasActiveFilters={hasActiveFilters}
      />

      {status === 'loading' && (
        <p className="theme-muted services-state" role="status">Loading professionals...</p>
      )}

      {status === 'error' && (
        <div className="detail-card services-state" role="alert">
          <p className="theme-alert">Could not load professionals. Please try again.</p>
          <button
            type="button"
            className="filter-reset mt-4"
            onClick={() => setRetryKey(key => key + 1)}
          >
            Retry
          </button>
        </div>
      )}

      {status === 'ready' && workers.length === 0 && (
        <div className="detail-card services-state" role="status">
          <h2>No matching professionals</h2>
          <p className="theme-muted mt-2">Try widening your city, area, rating or fee filter.</p>
          {hasActiveFilters && (
            <button type="button" className="filter-reset mt-4" onClick={handleReset}>
              Reset filters
            </button>
          )}
        </div>
      )}

      {status === 'ready' && workers.length > 0 && (
        <>
          <div className="services-meta-bar">
            <p className="services-count" role="status">
              Showing <strong>{workers.length}</strong> {workers.length === 1 ? 'professional' : 'professionals'}
            </p>
          </div>
          <ul className="featured-grid">
            {workers.map(worker => (
              <li key={worker.id}><WorkerCard worker={worker} /></li>
            ))}
          </ul>
        </>
      )}
    </main>
  )
}
