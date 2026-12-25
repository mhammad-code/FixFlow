// Let visitors search, filter, sort and reset the public professional directory.
import { Building2, MapPin, RotateCcw, Search } from 'lucide-react'

export default function FilterBar({ filters, categories, onChange, onReset, hasActiveFilters }) {
  function update(field, value) {
    onChange({ ...filters, [field]: value })
  }

  return (
    <form className="filter-bar" role="search" aria-label="Filter professionals" onSubmit={event => event.preventDefault()}>
      <div className="filter-bar-heading">
        <h2>Filter professionals</h2>
        <button type="button" className="filter-reset" onClick={onReset} disabled={!hasActiveFilters}>
          <RotateCcw size={15} aria-hidden="true" /> Reset filters
        </button>
      </div>

      <div className="filter-field filter-search">
        <label htmlFor="filter-q">Search</label>
        <div className="field-with-icon">
          <Search size={16} aria-hidden="true" />
          <input
            id="filter-q"
            type="search"
            placeholder="Name, service, or area"
            value={filters.q}
            data-active={Boolean(filters.q.trim())}
            onChange={event => update('q', event.target.value)}
          />
        </div>
      </div>

      <div className="filter-field">
        <label htmlFor="filter-category">Service</label>
        <select
          id="filter-category"
          value={filters.category}
          data-active={Boolean(filters.category)}
          onChange={event => update('category', event.target.value)}
        >
          <option value="">All services</option>
          {categories.map(item => (
            <option key={item.slug} value={item.slug}>{item.name}</option>
          ))}
        </select>
      </div>

      <div className="filter-field">
        <label htmlFor="filter-city">City</label>
        <div className="field-with-icon">
          <Building2 size={16} aria-hidden="true" />
          <input id="filter-city" type="text" placeholder="e.g. Lahore" value={filters.city}
            data-active={Boolean(filters.city.trim())} onChange={event => update('city', event.target.value)} />
        </div>
      </div>

      <div className="filter-field">
        <label htmlFor="filter-area">Area or neighbourhood</label>
        <div className="field-with-icon">
          <MapPin size={16} aria-hidden="true" />
          <input id="filter-area" type="text" placeholder="e.g. Gulberg" value={filters.area}
            data-active={Boolean(filters.area.trim())} onChange={event => update('area', event.target.value)} />
        </div>
      </div>

      <div className="filter-field filter-refinement">
        <label htmlFor="filter-rating">Minimum rating</label>
        <select
          id="filter-rating"
          value={filters.minRating}
          data-active={Boolean(filters.minRating)}
          onChange={event => update('minRating', event.target.value)}
        >
          <option value="">Any rating</option>
          <option value="4">4+ stars</option>
          <option value="3">3+ stars</option>
          <option value="2">2+ stars</option>
        </select>
      </div>

      <div className="filter-field filter-refinement">
        <label htmlFor="filter-fee">Maximum visit fee (PKR)</label>
        <input
          id="filter-fee"
          type="number"
          min="0"
          step="100"
          placeholder="e.g. 1200"
          value={filters.maxFee}
          data-active={filters.maxFee !== ''}
          onChange={event => update('maxFee', event.target.value)}
        />
      </div>

      <div className="filter-field filter-refinement">
        <label htmlFor="filter-sort">Sort by</label>
        <select
          id="filter-sort"
          value={filters.sort}
          data-active={filters.sort !== 'rating'}
          onChange={event => update('sort', event.target.value)}
        >
          <option value="rating">Highest rated</option>
          <option value="fee_asc">Fee: Low to high</option>
          <option value="fee_desc">Fee: High to low</option>
        </select>
      </div>

    </form>
  )
}
