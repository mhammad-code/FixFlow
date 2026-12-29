// Display the searchable, filterable directory of approved professionals.
import { useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { getCategories } from '../api/categoryApi.js'
import { getWorkerPage } from '../api/workerApi.js'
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

// These display-only names fill service categories without creating bookable worker accounts.
const upcomingProfiles = [
  { id: 'upcoming-ac-repair', name: 'Noor', categorySlug: 'ac-repair' },
  { id: 'upcoming-carpentry', name: 'Hassan', categorySlug: 'carpentry' },
  { id: 'upcoming-painting', name: 'Sara', categorySlug: 'painting' },
  { id: 'upcoming-cleaning', name: 'Hina', categorySlug: 'cleaning' },
]

export default function Services() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [categories, setCategories] = useState([])
  const [workers, setWorkers] = useState([])
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 })
  const [status, setStatus] = useState('loading')
  const [retryKey, setRetryKey] = useState(0)
  const headingRef = useRef(null)
  const requestedPage = Number(searchParams.get('page'))
  const page = Number.isSafeInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1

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

  const visibleUpcoming = useMemo(() => {
    if (page !== 1 || filters.city || filters.area || filters.minRating || filters.maxFee) return []
    const search = filters.q.trim().toLocaleLowerCase()
    return upcomingProfiles.flatMap(profile => {
      const category = categories.find(item => item.slug === profile.categorySlug)
      if (!category || (filters.category && filters.category !== profile.categorySlug)) return []
      if (search && !`${profile.name} ${category.name}`.toLocaleLowerCase().includes(search)) return []
      return [{ ...profile, profession: category.name, upcoming: true }]
    })
  }, [categories, filters, page])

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

    const params = { page }
    if (filters.q.trim()) params.q = filters.q.trim()
    if (filters.category) params.category = filters.category
    if (filters.city.trim()) params.city = filters.city.trim()
    if (filters.area.trim()) params.area = filters.area.trim()
    if (filters.minRating) params.minRating = filters.minRating
    if (filters.maxFee) params.maxFee = filters.maxFee
    if (filters.sort && filters.sort !== 'rating') params.sort = filters.sort

    getWorkerPage(params, controller.signal)
      .then(({ data, meta }) => {
        if (controller.signal.aborted) return
        if (page > meta.pages) {
          const next = new URLSearchParams(searchParams)
          if (meta.pages === 1) next.delete('page')
          else next.set('page', String(meta.pages))
          setSearchParams(next, { replace: true })
          return
        }
        setWorkers(data)
        setPagination(meta)
        setStatus('ready')
      })
      .catch(() => {
        if (!controller.signal.aborted) setStatus('error')
      })

    return () => controller.abort()
  }, [filters, page, retryKey, searchParams, setSearchParams])

  function changePage(nextPage) {
    const params = new URLSearchParams(searchParams)
    if (nextPage === 1) params.delete('page')
    else params.set('page', String(nextPage))
    setSearchParams(params)
    headingRef.current?.focus({ preventScroll: true })
    headingRef.current?.scrollIntoView({ block: 'center', behavior: 'instant' })
  }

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
      <link rel="canonical" href="https://www.fixflowpk.click/services" />
      <header className="services-header">
        <h1 className="services-title" ref={headingRef} tabIndex={-1}>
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

      {status === 'ready' && workers.length === 0 && visibleUpcoming.length === 0 && (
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
              Showing <strong>{(pagination.page - 1) * pagination.limit + 1}–{(pagination.page - 1) * pagination.limit + workers.length}</strong> of {pagination.total}
            </p>
          </div>
          <ul className="featured-grid">
            {workers.map(worker => (
              <li key={worker.id}><WorkerCard worker={worker} /></li>
            ))}
          </ul>
          {pagination.pages > 1 && (
            <nav className="services-pagination" aria-label="Professionals pages">
              <button className="booking-btn-secondary" type="button" disabled={pagination.page === 1}
                onClick={() => changePage(pagination.page - 1)}>Previous</button>
              <span className="theme-muted" role="status">Page {pagination.page} of {pagination.pages}</span>
              <button className="booking-btn-secondary" type="button" disabled={pagination.page === pagination.pages}
                onClick={() => changePage(pagination.page + 1)}>Next</button>
            </nav>
          )}
        </>
      )}

      {status === 'ready' && visibleUpcoming.length > 0 && (
        <section className="services-upcoming" aria-labelledby="services-upcoming-title">
          <h2 id="services-upcoming-title">More service profiles</h2>
          <p className="theme-muted">These profiles are not accepting bookings yet.</p>
          <ul className="featured-grid">
            {visibleUpcoming.map(worker => (
              <li key={worker.id}><WorkerCard worker={worker} /></li>
            ))}
          </ul>
        </section>
      )}
    </main>
  )
}
